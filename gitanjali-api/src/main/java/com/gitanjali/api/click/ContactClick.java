package com.gitanjali.api.click;

import com.gitanjali.api.common.Style;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** One tap on a WhatsApp or phone link. Holds no personal data. */
@Entity
@Table(name = "contact_clicks")
public class ContactClick {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClickChannel channel;

    @Enumerated(EnumType.STRING)
    private Style style;

    @Column(length = 200)
    private String page;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected ContactClick() {}

    public ContactClick(ClickChannel channel, Style style, String page) {
        this.channel = channel;
        this.style = style;
        this.page = page;
    }

    public Long getId() { return id; }
    public ClickChannel getChannel() { return channel; }
    public Style getStyle() { return style; }
    public String getPage() { return page; }
    public Instant getCreatedAt() { return createdAt; }
}
