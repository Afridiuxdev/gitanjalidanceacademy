package com.gitanjali.api.upload;

import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import java.util.concurrent.TimeUnit;

/** Serves uploaded photos at /uploads/**. File names are random UUIDs, so they can be cached for a long time. */
@Configuration
public class UploadResourceConfig implements WebMvcConfigurer {

    private final String location;

    public UploadResourceConfig(@Value("${app.upload-dir:uploads}") String dir) {
        this.location = Path.of(dir).toAbsolutePath().normalize().toUri().toString();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(location)
                .setCacheControl(CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic());
    }
}
