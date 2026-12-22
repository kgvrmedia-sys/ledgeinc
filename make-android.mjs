import fs from 'node:fs';

const files = {
  'android/build.gradle': `buildscript {
    repositories { google(); mavenCentral() }
    dependencies { classpath 'com.android.tools.build:gradle:8.2.2' }
}
allprojects {
    repositories { google(); mavenCentral() }
}
`,
  'android/settings.gradle': `include ':app'
rootProject.name = "LedgeInc"
`,
  'android/gradle.properties': `org.gradle.jvmargs=-Xmx2048m
android.useAndroidX=true
`,
  'android/app/build.gradle': `apply plugin: 'com.android.application'
android {
    namespace 'com.kgvr.ledgeinc'
    compileSdk 34
    defaultConfig {
        applicationId "com.kgvr.ledgeinc"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "0.1.0"
    }
    buildTypes {
        debug { minifyEnabled false }
    }
}
`,
  'android/app/src/main/AndroidManifest.xml': `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:label="LedgeInc"
        android:icon="@mipmap/ic_launcher"
        android:theme="@android:style/Theme.DeviceDefault.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  'android/app/src/main/java/com/kgvr/ledgeinc/MainActivity.java': `package com.kgvr.ledgeinc;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        web.setWebViewClient(new WebViewClient());
        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
    }
}
`,
};

for (const [path, content] of Object.entries(files)) {
  fs.mkdirSync(path.substring(0, path.lastIndexOf('/')), { recursive: true });
  fs.writeFileSync(path, content);
}

fs.mkdirSync('android/app/src/main/assets', { recursive: true });
fs.copyFileSync('ledgeinc-prototype.html', 'android/app/src/main/assets/index.html');

fs.mkdirSync('android/app/src/main/res/mipmap-hdpi', { recursive: true });
const logo = ['logo.png', 'logo.jpg', 'logo.jpeg'].find(f => fs.existsSync(f));
if (logo) {
  fs.copyFileSync(logo, 'android/app/src/main/res/mipmap-hdpi/ic_launcher.png');
} else {
  // 1x1 transparent PNG fallback
  fs.writeFileSync(
    'android/app/src/main/res/mipmap-hdpi/ic_launcher.png',
    Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64'),
  );
}

console.log('Android project generated.');
