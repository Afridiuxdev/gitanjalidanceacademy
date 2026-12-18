package com.gitanjali.api.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the first admin from ADMIN_USERNAME / ADMIN_PASSWORD when no admin exists yet. */
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final AdminUserRepository admins;
    private final PasswordEncoder encoder;
    private final String username;
    private final String password;

    public AdminBootstrap(AdminUserRepository admins, PasswordEncoder encoder,
                          @Value("${app.admin.username:}") String username,
                          @Value("${app.admin.password:}") String password) {
        this.admins = admins;
        this.encoder = encoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (admins.count() > 0) return;
        if (username.isBlank() || password.length() < 8) {
            log.warn("No admin account yet. Set ADMIN_USERNAME and ADMIN_PASSWORD (8+ characters) in .env and restart.");
            return;
        }
        admins.save(new AdminUser(username.trim(), encoder.encode(password)));
        log.info("Created admin account '{}'. You can remove ADMIN_PASSWORD from .env now.", username.trim());
    }
}
