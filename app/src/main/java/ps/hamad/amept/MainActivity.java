package ps.hamad.amept;

import android.Manifest;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyPermanentlyInvalidatedException;
import android.security.keystore.KeyProperties;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.fragment.app.FragmentActivity;
import androidx.webkit.WebViewAssetLoader;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.journeyapps.barcodescanner.ScanContract;
import com.journeyapps.barcodescanner.ScanOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.Locale;
import java.util.Map;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * AME PT Android shell. Hosts the offline bilingual web app on a secure in-app origin and exposes
 * phone capabilities through window.AndroidBridge: TTS, vibration, keep-screen-on, local notifications,
 * biometric unlock (PIN sealed in Android Keystore), PDF render/share, QR generate/scan, dictation,
 * camera permission for on-device pose estimation, file save and print. No network is used.
 */
public class MainActivity extends FragmentActivity {
    static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String START_URL = ORIGIN + "/assets/index.html";
    private static final int REQ_FILE = 11, REQ_CAMERA = 12, REQ_DICT = 13, REQ_NOTIF = 14;

    private WebView web;
    private FrameLayout root;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingPermission;
    private TextToSpeech tts;
    private boolean ttsReady = false, ttsWarned = false;
    private String dictationField;
    private ActivityResultLauncher<ScanOptions> qrLauncher;
    private final Handler ui = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView.enableSlowWholeDocumentDraw();
        root = new FrameLayout(this);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", path -> assetResponse(path))
                .build();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");

        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) { return loader.shouldInterceptRequest(request.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) { return !"appassets.androidplatform.net".equals(request.getUrl().getHost()); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) request.grant(request.getResources());
                    else { pendingPermission = request; requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA); }
                });
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try { startActivityForResult(params.createIntent(), REQ_FILE); } catch (Exception e) { fileCallback = null; return false; }
                return true;
            }
        });

        qrLauncher = registerForActivityResult(new ScanContract(), result -> {
            if (result != null && result.getContents() != null) js("window.__ameNative&&window.__ameNative.scan&&window.__ameNative.scan(" + JSONObject.quote(result.getContents()) + ")");
        });

        tts = new TextToSpeech(this, status -> ttsReady = status == TextToSpeech.SUCCESS);
        if (savedInstanceState != null) web.restoreState(savedInstanceState); else web.loadUrl(START_URL);
    }

    /** Serves bundled assets with correct MIME types (needed for ES modules and WebAssembly of the pose engine). */
    private WebResourceResponse assetResponse(String path) {
        try {
            InputStream in = getAssets().open(path);
            String mime = "application/octet-stream";
            String p = path.toLowerCase(Locale.ROOT);
            if (p.endsWith(".html")) mime = "text/html";
            else if (p.endsWith(".js") || p.endsWith(".mjs")) mime = "text/javascript";
            else if (p.endsWith(".wasm")) mime = "application/wasm";
            else if (p.endsWith(".json")) mime = "application/json";
            else if (p.endsWith(".css")) mime = "text/css";
            else if (p.endsWith(".png")) mime = "image/png";
            WebResourceResponse r = new WebResourceResponse(mime, mime.startsWith("text/") ? "utf-8" : null, in);
            Map<String, String> h = new java.util.HashMap<>();
            h.put("Access-Control-Allow-Origin", ORIGIN);
            h.put("Cache-Control", "no-store");
            r.setResponseHeaders(h);
            return r;
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
        }
    }

    private void js(String code) { ui.post(() -> web.evaluateJavascript(code, null)); }
    private void toast(String m) { ui.post(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show()); }

    @Override public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQ_CAMERA && pendingPermission != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) pendingPermission.grant(pendingPermission.getResources());
            else pendingPermission.deny();
            pendingPermission = null;
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fileCallback = null;
        } else if (requestCode == REQ_DICT && dictationField != null) {
            if (resultCode == RESULT_OK && data != null) {
                ArrayList<String> r = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
                if (r != null && !r.isEmpty()) js("window.__ameNative&&window.__ameNative.dictation(" + JSONObject.quote(dictationField) + "," + JSONObject.quote(r.get(0)) + ")");
            }
            dictationField = null;
        }
    }

    @Override protected void onSaveInstanceState(@NonNull Bundle outState) { super.onSaveInstanceState(outState); web.saveState(outState); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    @Override protected void onDestroy() { if (tts != null) tts.shutdown(); super.onDestroy(); }

    /* ---------------- Biometric (PIN sealed by a Keystore key that requires biometric auth) ---------------- */
    private SharedPreferences bioPrefs() { return getSharedPreferences("bio", MODE_PRIVATE); }
    private SecretKey bioKey(String user, boolean create) throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null);
        String alias = "amept_bio_" + user;
        if (ks.containsAlias(alias) && !create) return (SecretKey) ks.getKey(alias, null);
        KeyGenerator kg = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        KeyGenParameterSpec.Builder b = new KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256).setUserAuthenticationRequired(true);
        if (Build.VERSION.SDK_INT >= 24) b.setInvalidatedByBiometricEnrollment(true);
        kg.init(b.build());
        return kg.generateKey();
    }
    private void bioPrompt(Cipher c, String title, BiometricPrompt.AuthenticationCallback cb) {
        BiometricPrompt bp = new BiometricPrompt(this, ContextCompat.getMainExecutor(this), cb);
        BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder().setTitle(title).setSubtitle("AME PT")
                .setNegativeButtonText("إلغاء / Cancel").setAllowedAuthenticators(androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_STRONG).build();
        bp.authenticate(info, new BiometricPrompt.CryptoObject(c));
    }
    private void bioRemoveUser(String user) {
        bioPrefs().edit().remove("ct_" + user).remove("iv_" + user).apply();
        try { KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null); ks.deleteEntry("amept_bio_" + user); } catch (Exception ignored) { }
    }

    /* ---------------- PDF rendering from HTML (Arabic shaping by the system WebView) ---------------- */
    private void renderPdf(String html, String fileName, boolean share) {
        final float density = getResources().getDisplayMetrics().density;
        final int widthPx = (int) (794 * density); // A4 at 96 CSS px/inch
        final WebView pv = new WebView(this);
        pv.getSettings().setJavaScriptEnabled(false);
        pv.getSettings().setUseWideViewPort(false);
        pv.getSettings().setLoadWithOverviewMode(false);
        pv.setBackgroundColor(Color.WHITE);
        root.addView(pv, 0, new FrameLayout.LayoutParams(widthPx, ViewGroup.LayoutParams.WRAP_CONTENT));
        pv.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                ui.postDelayed(() -> {
                    try {
                        int contentH = (int) (pv.getContentHeight() * density) + 40;
                        pv.measure(View.MeasureSpec.makeMeasureSpec(widthPx, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(contentH, View.MeasureSpec.EXACTLY));
                        pv.layout(0, 0, widthPx, contentH);
                        PdfDocument doc = new PdfDocument();
                        float scale = 595f / widthPx; int pageH = (int) (842 / scale);
                        int pages = Math.max(1, (int) Math.ceil(contentH / (double) pageH));
                        for (int i = 0; i < pages; i++) {
                            PdfDocument.Page page = doc.startPage(new PdfDocument.PageInfo.Builder(595, 842, i + 1).create());
                            Canvas c = page.getCanvas(); c.drawColor(Color.WHITE); c.scale(scale, scale); c.translate(0, -i * pageH);
                            pv.draw(c); doc.finishPage(page);
                        }
                        File dir = new File(getCacheDir(), "pdf"); dir.mkdirs();
                        File f = new File(dir, fileName);
                        try (FileOutputStream fos = new FileOutputStream(f)) { doc.writeTo(fos); }
                        doc.close();
                        root.removeView(pv); pv.destroy();
                        if (share) {
                            Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                            Intent send = new Intent(Intent.ACTION_SEND).setType("application/pdf").putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(Intent.createChooser(send, "AME PT"));
                        } else {
                            byte[] bytes = readAll(f);
                            toast(saveToDownloads(fileName, bytes, "application/pdf"));
                        }
                    } catch (Exception e) { toast("PDF: " + e.getMessage()); root.removeView(pv); }
                }, 600);
            }
        });
        pv.loadDataWithBaseURL(ORIGIN + "/assets/", html, "text/html", "utf-8", null);
    }
    private static byte[] readAll(File f) throws Exception { try (InputStream in = new FileInputStream(f); ByteArrayOutputStream bo = new ByteArrayOutputStream()) { byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0) bo.write(b, 0, n); return bo.toByteArray(); } }

    private String saveToDownloads(String name, byte[] bytes, String mime) throws Exception {
        String safe = name.replaceAll("[^A-Za-z0-9._-]", "_");
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues v = new ContentValues();
            v.put(MediaStore.Downloads.DISPLAY_NAME, safe);
            v.put(MediaStore.Downloads.MIME_TYPE, mime);
            v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/AME_PT");
            Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (uri == null) throw new Exception("insert failed");
            try (OutputStream os = getContentResolver().openOutputStream(uri)) { os.write(bytes); }
            return "Download/AME_PT/" + safe;
        }
        File f = new File(getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS), safe);
        try (FileOutputStream fos = new FileOutputStream(f)) { fos.write(bytes); }
        return f.getAbsolutePath();
    }

    /** Native helpers callable from the web app. */
    private class Bridge {
        @JavascriptInterface public boolean saveFile(String name, String content, String mime) {
            try { toast(saveToDownloads(name, content.getBytes(StandardCharsets.UTF_8), mime == null || mime.isEmpty() ? "application/octet-stream" : mime)); return true; }
            catch (Exception e) { toast("Save failed: " + e.getMessage()); return false; }
        }
        @JavascriptInterface public void print() {
            ui.post(() -> { PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE); String job = "AME_PT_" + System.currentTimeMillis(); pm.print(job, web.createPrintDocumentAdapter(job), new PrintAttributes.Builder().build()); });
        }
        @JavascriptInterface public void speak(String text, String lang, double rate) {
            if (!ttsReady || tts == null) return;
            Locale loc = "ar".equals(lang) ? new Locale("ar") : Locale.UK;
            int r = tts.setLanguage(loc);
            if ((r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) && !ttsWarned) {
                ttsWarned = true; toast("Arabic voice not installed: Settings › Text-to-speech › install Arabic voice / ثبّت الصوت العربي من إعدادات تحويل النص إلى كلام");
            }
            tts.setSpeechRate((float) rate);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "amept");
        }
        @JavascriptInterface public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null) return;
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(Math.max(20, ms), VibrationEffect.DEFAULT_AMPLITUDE)); else v.vibrate(ms);
        }
        @JavascriptInterface public void keepScreenOn(boolean on) {
            ui.post(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
        @JavascriptInterface public boolean scheduleReminder(int id, int hour, int minute, boolean daily, double whenMs, String title, String text) {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                ui.post(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF));
            try {
                JSONObject r = new JSONObject().put("id", id).put("hour", hour).put("minute", minute).put("daily", daily).put("when", (long) whenMs).put("title", title).put("text", text);
                Reminders.save(MainActivity.this, r); Reminders.schedule(MainActivity.this, r); return true;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public void cancelReminder(int id) { Reminders.cancel(MainActivity.this, id); }
        @JavascriptInterface public String bioUsers() {
            JSONArray a = new JSONArray();
            for (String k : bioPrefs().getAll().keySet()) if (k.startsWith("ct_")) a.put(k.substring(3));
            return a.toString();
        }
        @JavascriptInterface public void bioEnroll(String user, String pin) {
            ui.post(() -> {
                try {
                    Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, bioKey(user, true));
                    bioPrompt(c, "تفعيل البصمة / Enable fingerprint", new BiometricPrompt.AuthenticationCallback() {
                        @Override public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult res) {
                            try {
                                Cipher ac = res.getCryptoObject().getCipher();
                                byte[] ct = ac.doFinal(pin.getBytes(StandardCharsets.UTF_8));
                                bioPrefs().edit().putString("ct_" + user, Base64.encodeToString(ct, Base64.NO_WRAP)).putString("iv_" + user, Base64.encodeToString(ac.getIV(), Base64.NO_WRAP)).apply();
                                js("window.__ameNative&&window.__ameNative.bio&&window.__ameNative.bio('enrolled')");
                            } catch (Exception e) { js("window.__ameNative&&window.__ameNative.bio&&window.__ameNative.bio(" + JSONObject.quote(String.valueOf(e.getMessage())) + ")"); }
                        }
                        @Override public void onAuthenticationError(int code, @NonNull CharSequence msg) { js("window.__ameNative&&window.__ameNative.bio&&window.__ameNative.bio(" + JSONObject.quote(msg.toString()) + ")"); }
                    });
                } catch (Exception e) { toast("Biometric: " + e.getMessage()); }
            });
        }
        @JavascriptInterface public void bioUnlock(String user) {
            ui.post(() -> {
                try {
                    String ct = bioPrefs().getString("ct_" + user, null), iv = bioPrefs().getString("iv_" + user, null);
                    if (ct == null || iv == null) { toast("Not enrolled"); return; }
                    Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                    c.init(Cipher.DECRYPT_MODE, bioKey(user, false), new GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)));
                    bioPrompt(c, "دخول AME PT / Sign in", new BiometricPrompt.AuthenticationCallback() {
                        @Override public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult res) {
                            try {
                                String pin = new String(res.getCryptoObject().getCipher().doFinal(Base64.decode(ct, Base64.NO_WRAP)), StandardCharsets.UTF_8);
                                js("window.__ameNative&&window.__ameNative.bioLogin(" + JSONObject.quote(user) + "," + JSONObject.quote(pin) + ")");
                            } catch (Exception e) { toast("Biometric: " + e.getMessage()); }
                        }
                    });
                } catch (KeyPermanentlyInvalidatedException e) {
                    bioRemoveUser(user); toast("Fingerprints changed — sign in with PIN and enable again / تغيّرت البصمات — ادخل بالرمز وفعّل من جديد");
                } catch (Exception e) { toast("Biometric: " + e.getMessage()); }
            });
        }
        @JavascriptInterface public void bioRemove(String user) { bioRemoveUser(user); }
        @JavascriptInterface public void sharePdf(String html, String fileName, boolean share) { ui.post(() -> renderPdf(html, fileName, share)); }
        @JavascriptInterface public String qrPng(String text, int size) {
            try {
                Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class); hints.put(EncodeHintType.MARGIN, 1); hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
                BitMatrix m = new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, size, size, hints);
                Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.RGB_565);
                for (int x = 0; x < size; x++) for (int y = 0; y < size; y++) bmp.setPixel(x, y, m.get(x, y) ? Color.BLACK : Color.WHITE);
                ByteArrayOutputStream bo = new ByteArrayOutputStream(); bmp.compress(Bitmap.CompressFormat.PNG, 100, bo);
                return "data:image/png;base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void scanQr() {
            ui.post(() -> qrLauncher.launch(new ScanOptions().setDesiredBarcodeFormats(ScanOptions.QR_CODE).setPrompt("AME PT — QR").setBeepEnabled(true).setOrientationLocked(false)));
        }
        @JavascriptInterface public void startDictation(String fieldId, String lang) {
            ui.post(() -> {
                dictationField = fieldId;
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar".equals(lang) ? "ar" : "en-US")
                        .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
                try { startActivityForResult(i, REQ_DICT); } catch (Exception e) { dictationField = null; toast("Speech recognition not available on this device"); }
            });
        }
    }
}
