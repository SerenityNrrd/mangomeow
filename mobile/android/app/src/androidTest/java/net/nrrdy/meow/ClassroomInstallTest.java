package net.nrrdy.meow;

import static org.junit.Assert.*;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class ClassroomInstallTest {

    @Test
    public void startsOnBundledPageWithNoRemoteServer() throws Exception {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        try (java.io.InputStream in = context.getAssets().open("capacitor.config.json");
             java.util.Scanner reader = new java.util.Scanner(in, "UTF-8").useDelimiter("\\A")) {
            JSONObject server = new JSONObject(reader.next()).getJSONObject("server");
            assertFalse(server.has("url"));
            // Android concatenates the path directly onto https://localhost.
            assertEquals("/index.html", server.getString("appStartPath"));
        }
        try (java.io.InputStream page = context.getAssets().open("public/index.html")) {
            assertTrue(page.available() > 0);
        }
    }

    @Test
    public void shipsSignedCatalogWithoutBundlingTheMediaLibrary() throws Exception {

        Context appContext = InstrumentationRegistry.getInstrumentation().getTargetContext();

        assertEquals("net.nrrdy.meow", appContext.getPackageName());
        assertEquals(0, appContext.getAssets().list("public/packs").length);
        try (java.io.InputStream catalog = appContext.getAssets().open("public/catalog.json")) {
            assertTrue(catalog.available() > 0);
        }
    }
}
