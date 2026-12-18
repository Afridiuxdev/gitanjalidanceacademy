package com.gitanjali.api.cms;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.gitanjali.api.common.NotFoundException;
import com.gitanjali.api.common.Style;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminCmsController {

    public record ItemForm(Style style, int sortOrder, boolean active, JsonNode data) {}

    private final CmsItemRepository items;
    private final SiteSettingRepository settings;
    private final ObjectMapper json;

    public AdminCmsController(CmsItemRepository items, SiteSettingRepository settings, ObjectMapper json) {
        this.items = items;
        this.settings = settings;
        this.json = json;
    }

    @GetMapping("/cms/{kind}")
    public List<Map<String, Object>> list(@PathVariable String kind) {
        CmsKinds.check(kind);
        return items.findByKindOrderBySortOrderAscIdAsc(kind).stream().map(this::view).toList();
    }

    @PostMapping("/cms/{kind}")
    public ResponseEntity<Map<String, Object>> create(@PathVariable String kind, @RequestBody ItemForm f) {
        CmsKinds.check(kind);
        CmsItem i = new CmsItem();
        i.setKind(kind);
        return ResponseEntity.status(HttpStatus.CREATED).body(view(items.save(apply(i, f))));
    }

    @PutMapping("/cms/{kind}/{id}")
    public Map<String, Object> update(@PathVariable String kind, @PathVariable Long id, @RequestBody ItemForm f) {
        CmsItem i = find(kind, id);
        return view(items.save(apply(i, f)));
    }

    @DeleteMapping("/cms/{kind}/{id}")
    public ResponseEntity<Void> delete(@PathVariable String kind, @PathVariable Long id) {
        items.delete(find(kind, id));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/settings")
    public JsonNode getSettings() throws Exception {
        return json.readTree(settings.findById("site").map(SiteSetting::getValue).orElse("{}"));
    }

    @PutMapping("/settings")
    public JsonNode saveSettings(@RequestBody JsonNode body) throws Exception {
        if (!body.isObject()) throw new IllegalArgumentException("Settings must be an object.");
        String wa = body.path("whatsappNumber").asText("");
        if (!wa.isBlank() && !wa.matches("^\\d{11,13}$")) {
            throw new IllegalArgumentException("WhatsApp number: digits only with country code, e.g. 919876543210.");
        }
        SiteSetting s = settings.findById("site").orElseGet(() -> new SiteSetting("site", "{}"));
        // Merge, so fields the admin form does not know about are kept.
        ObjectNode merged = (ObjectNode) json.readTree(s.getValue());
        merged.setAll((ObjectNode) body);
        s.setValue(json.writeValueAsString(merged));
        settings.save(s);
        return merged;
    }

    private CmsItem apply(CmsItem i, ItemForm f) {
        if (f.data() == null || !f.data().isObject()) throw new IllegalArgumentException("Missing content.");
        for (String field : CmsKinds.REQUIRED.get(i.getKind())) {
            if (f.data().path(field).asText("").isBlank()) throw new IllegalArgumentException("Fill in \"" + field + "\".");
        }
        i.setStyle(f.style());
        i.setSortOrder(f.sortOrder());
        i.setActive(f.active());
        i.setData(f.data().toString());
        return i;
    }

    private CmsItem find(String kind, Long id) {
        CmsKinds.check(kind);
        CmsItem i = items.findById(id).orElseThrow(() -> new NotFoundException("Item"));
        if (!i.getKind().equals(kind)) throw new NotFoundException("Item");
        return i;
    }

    Map<String, Object> view(CmsItem i) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", i.getId());
        m.put("kind", i.getKind());
        m.put("style", i.getStyle());
        m.put("sortOrder", i.getSortOrder());
        m.put("active", i.isActive());
        try {
            m.put("data", json.readTree(i.getData()));
        } catch (Exception e) {
            m.put("data", Map.of());
        }
        return m;
    }
}
