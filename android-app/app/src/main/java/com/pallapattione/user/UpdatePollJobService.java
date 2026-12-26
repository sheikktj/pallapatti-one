package com.pallapattione.user;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

public class UpdatePollJobService extends JobService {

    public static final String PREFS_NAME = "p1_bg_push_prefs";
    public static final String KEY_API_URL = "api_url";
    public static final String KEY_LAST_NOTICE = "last_notice_key";
    public static final String KEY_LAST_VERSION = "last_app_version";
    public static final String CHANNEL_ID = "p1_live_updates";
    private static final int JOB_ID = 4301;
    private static final String VERSION_URL = "https://sheikktj.github.io/pallapatti-one/version.json";

    public static void ensureNotificationChannel(Context ctx) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID,
                "Pallapatti One அறிவிப்புகள் & அப்டேட்கள்",
                NotificationManager.IMPORTANCE_HIGH
            );
            ch.setDescription("பள்ளப்பட்டி ஒன் முக்கிய அறிவிப்புகள் மற்றும் புதிய அப்டேட் தகவல்கள்");
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
    }

    public static void schedulePeriodic(Context ctx) {
        try {
            JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            ComponentName cn = new ComponentName(ctx, UpdatePollJobService.class);
            JobInfo.Builder builder = new JobInfo.Builder(JOB_ID, cn)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPersisted(true)
                .setPeriodic(15 * 60 * 1000L);
            js.schedule(builder.build());
        } catch (Exception ignored) {}
    }

    public static boolean canPostNotifications(Context ctx) {
        if (Build.VERSION.SDK_INT >= 33) {
            return ctx.checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED;
        }
        return true;
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        new Thread(() -> {
            try {
                checkUpdatesAndNotices();
            } catch (Exception ignored) {
            } finally {
                jobFinished(params, false);
            }
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }

    private void checkUpdatesAndNotices() {
        ensureNotificationChannel(this);
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);

        // 1. Check App Updates (version.json)
        try {
            String vBody = fetchUrlWithRedirects(VERSION_URL + "?t=" + System.currentTimeMillis());
            if (vBody != null && vBody.trim().startsWith("{")) {
                JSONObject vObj = new JSONObject(vBody);
                String liveVer = vObj.optString("version", "").trim();
                String notes = vObj.optString("notesTa", "").trim();
                if (notes.isEmpty()) notes = vObj.optString("notesEn", "புதிய வசதிகள் இணைக்கப்பட்டுள்ளன!").trim();

                if (!liveVer.isEmpty()) {
                    String prevVer = prefs.getString(KEY_LAST_VERSION, "");
                    if (!prevVer.isEmpty() && !prevVer.equals(liveVer)) {
                        postNotification(
                            4310,
                            "♻️ பள்ளப்பட்டி ஒன் புதிய அப்டேட்!",
                            notes + " (" + liveVer + ")"
                        );
                    }
                    prefs.edit().putString(KEY_LAST_VERSION, liveVer).apply();
                }
            }
        } catch (Exception ignored) {}

        // 2. Check Live Dashboard Notices (Google Apps Script LIVE_API_URL)
        try {
            String apiUrl = prefs.getString(KEY_API_URL, "").trim();
            if (!apiUrl.isEmpty() && apiUrl.startsWith("https://")) {
                String sep = apiUrl.contains("?") ? "&" : "?";
                String body = fetchUrlWithRedirects(apiUrl + sep + "action=all&t=" + System.currentTimeMillis());
                if (body != null && body.trim().startsWith("{")) {
                    JSONObject obj = new JSONObject(body);
                    JSONArray notices = obj.optJSONArray("notices");
                    if (notices != null && notices.length() > 0) {
                        JSONObject latest = notices.optJSONObject(notices.length() - 1);
                        if (latest != null) {
                            String msg = latest.optString("titleTa", "").trim();
                            if (msg.isEmpty()) msg = latest.optString("titleEn", "").trim();
                            if (msg.isEmpty()) msg = latest.optString("message", "").trim();
                            if (msg.isEmpty()) msg = latest.optString("text", "").trim();
                            String info = latest.optString("info", "").trim();

                            if (!msg.isEmpty()) {
                                String prevNotice = prefs.getString(KEY_LAST_NOTICE, "");
                                if (!prevNotice.isEmpty() && !prevNotice.equals(msg)) {
                                    String fullMsg = info.isEmpty() ? msg : (msg + " (" + info + ")");
                                    postNotification(
                                        4320,
                                        "📢 பள்ளப்பட்டி ஒன் முக்கிய அறிவிப்பு",
                                        fullMsg
                                    );
                                }
                                prefs.edit().putString(KEY_LAST_NOTICE, msg).apply();
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {}
    }

    private String fetchUrlWithRedirects(String urlStr) {
        String current = urlStr;
        for (int hops = 0; hops < 5; hops++) {
            HttpURLConnection conn = null;
            try {
                URL url = new URL(current);
                conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(10000);
                conn.setReadTimeout(12000);
                conn.setInstanceFollowRedirects(false);
                conn.setRequestProperty("User-Agent", "PallapattiOneUserAPK/43");
                int code = conn.getResponseCode();
                if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                    String loc = conn.getHeaderField("Location");
                    if (loc == null || loc.isEmpty()) return null;
                    current = loc;
                    continue;
                }
                if (code >= 200 && code < 300) {
                    BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), "UTF-8"));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) {
                        sb.append(line);
                    }
                    br.close();
                    return sb.toString();
                }
                return null;
            } catch (Exception e) {
                return null;
            } finally {
                if (conn != null) conn.disconnect();
            }
        }
        return null;
    }

    private void postNotification(int notifId, String title, String message) {
        if (!canPostNotifications(this)) return;
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            Intent openIntent = new Intent(this, MainActivity.class);
            openIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                piFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pi = PendingIntent.getActivity(this, notifId, openIntent, piFlags);

            Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);

            b.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(message)
                .setStyle(new Notification.BigTextStyle().bigText(message))
                .setAutoCancel(true)
                .setContentIntent(pi);

            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
                b.setDefaults(Notification.DEFAULT_ALL);
                b.setPriority(Notification.PRIORITY_HIGH);
            }
            nm.notify(notifId, b.build());
        } catch (Exception ignored) {}
    }
}
