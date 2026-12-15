package com.ione.onebrowser;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.UUID;

final class MobileData {
    static final String DEFAULT = "default";
    final SharedPreferences preferences;

    MobileData(Context context) {
        preferences = context.getSharedPreferences("one-browser", Context.MODE_PRIVATE);
    }

    int themeChoice() {
        return Math.max(0, Math.min(2, preferences.getInt("theme", 0)));
    }

    boolean usesDarkTheme(Configuration configuration) {
        int choice = themeChoice();
        return choice == 2 || (choice == 0 &&
            (configuration.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES);
    }

    static final class Profile {
        final String id;
        final String name;

        Profile(String id, String name) {
            this.id = id;
            this.name = name;
        }
    }

    ArrayList<Profile> profiles() {
        ArrayList<Profile> profiles = new ArrayList<>();
        JSONArray entries = array("profiles");
        for (int i = 0; i < entries.length(); i++) {
            JSONObject item = entries.optJSONObject(i);
            if (item != null && item.has("id") && item.has("name")) {
                profiles.add(new Profile(item.optString("id"), item.optString("name")));
            }
        }
        if (profiles.isEmpty()) profiles.add(new Profile(DEFAULT, "Personal"));
        return profiles;
    }

    Profile profile(String id) {
        for (Profile profile : profiles()) if (profile.id.equals(id)) return profile;
        return profiles().get(0);
    }

    Profile saveProfile(String id, String name) {
        ArrayList<Profile> list = profiles();
        if (name.isEmpty() || name.length() > 48 || (id == null && list.size() >= 12)) return null;
        for (Profile profile : list) {
            if (!profile.id.equals(id) && profile.name.equalsIgnoreCase(name)) return null;
        }
        Profile value = new Profile(id == null ? UUID.randomUUID().toString() : id, name);
        list.removeIf(profile -> profile.id.equals(value.id));
        list.add(value);
        writeProfiles(list);
        return value;
    }

    void deleteProfile(String id) {
        ArrayList<Profile> list = profiles();
        list.removeIf(profile -> profile.id.equals(id));
        writeProfiles(list);
        SharedPreferences.Editor edit = preferences.edit();
        for (String key : preferences.getAll().keySet()) if (key.startsWith(id + ".")) edit.remove(key);
        edit.apply();
    }

    private void writeProfiles(ArrayList<Profile> list) {
        JSONArray values = new JSONArray();
        for (Profile profile : list) {
            try {
                values.put(new JSONObject().put("id", profile.id).put("name", profile.name));
            } catch (JSONException impossible) { throw new IllegalStateException(impossible); }
        }
        put("profiles", values);
    }

    JSONArray array(String key) {
        try { return new JSONArray(preferences.getString(key, "[]")); }
        catch (JSONException invalid) { return new JSONArray(); }
    }

    void put(String key, JSONArray list) {
        preferences.edit().putString(key, list.toString()).apply();
    }

    void remember(String key, String url, String title, int limit) {
        forget(key, url);
        JSONArray previous = array(key);
        JSONArray next = new JSONArray();
        try { next.put(new JSONObject().put("url", url).put("title", title)); }
        catch (JSONException impossible) { throw new IllegalStateException(impossible); }
        for (int i = 0; i < Math.min(previous.length(), limit - 1); i++) next.put(previous.opt(i));
        put(key, next);
    }

    void forget(String key, String url) {
        JSONArray previous = array(key);
        JSONArray next = new JSONArray();
        for (int i = 0; i < previous.length(); i++) {
            JSONObject item = previous.optJSONObject(i);
            if (item != null && !url.equals(item.optString("url"))) next.put(item);
        }
        put(key, next);
    }
}
