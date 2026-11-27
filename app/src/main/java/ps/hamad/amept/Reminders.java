package ps.hamad.amept;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONObject;

import java.util.Calendar;

/** Local reminders: stored in SharedPreferences, scheduled with inexact AlarmManager alarms, restored after reboot. */
public final class Reminders {
    static final String CHANNEL = "amept_reminders";
    private Reminders() { }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminders", Context.MODE_PRIVATE); }
    static void save(Context c, JSONObject r) throws Exception { prefs(c).edit().putString(String.valueOf(r.getInt("id")), r.toString()).apply(); }

    static long nextTime(JSONObject r) {
        if (!r.optBoolean("daily")) return r.optLong("when");
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, r.optInt("hour")); cal.set(Calendar.MINUTE, r.optInt("minute")); cal.set(Calendar.SECOND, 0); cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 1000) cal.add(Calendar.DAY_OF_YEAR, 1);
        return cal.getTimeInMillis();
    }
    static PendingIntent pi(Context c, int id) {
        Intent i = new Intent(c, Fire.class).putExtra("id", id);
        return PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static void schedule(Context c, JSONObject r) {
        long t = nextTime(r);
        if (t <= System.currentTimeMillis()) return;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi(c, r.optInt("id")));
    }
    static void cancel(Context c, int id) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(pi(c, id));
        prefs(c).edit().remove(String.valueOf(id)).apply();
    }
    static void rescheduleAll(Context c) {
        for (Object v : prefs(c).getAll().values()) { try { schedule(c, new JSONObject(String.valueOf(v))); } catch (Exception ignored) { } }
    }

    /** Alarm fired → show notification; daily reminders re-arm for the next day. */
    public static class Fire extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent intent) {
            int id = intent.getIntExtra("id", 0);
            String s = prefs(c).getString(String.valueOf(id), null);
            if (s == null) return;
            try {
                JSONObject r = new JSONObject(s);
                if (Build.VERSION.SDK_INT >= 26) {
                    NotificationManager nm = c.getSystemService(NotificationManager.class);
                    nm.createNotificationChannel(new NotificationChannel(CHANNEL, "AME PT", NotificationManager.IMPORTANCE_HIGH));
                }
                Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                PendingIntent content = PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
                        .setSmallIcon(R.drawable.ic_notify).setContentTitle(r.optString("title", "AME PT")).setContentText(r.optString("text"))
                        .setStyle(new NotificationCompat.BigTextStyle().bigText(r.optString("text")))
                        .setPriority(NotificationCompat.PRIORITY_HIGH).setAutoCancel(true).setContentIntent(content)
                        .setVisibility(NotificationCompat.VISIBILITY_PRIVATE);
                try { NotificationManagerCompat.from(c).notify(id, b.build()); } catch (SecurityException ignored) { }
                if (r.optBoolean("daily")) schedule(c, r); else prefs(c).edit().remove(String.valueOf(id)).apply();
            } catch (Exception ignored) { }
        }
    }

    /** Restore alarms after reboot. */
    public static class Boot extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent intent) { rescheduleAll(c); }
    }
}
