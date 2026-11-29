# PLUG HQ — Technical Architecture, Implementation Plan & Database Schema

## 1. Executive Summary
**Plug HQ** is a Ghana-based retail and custom sourcing business operating via **1688.com** (China) and driven primarily by **Snapchat** traffic. 

* **Business Model:** Customers browse past deliveries/showcase items or submit custom sourcing requests. Plug HQ procures from 1688 suppliers, consolidates/ships from China to Ghana, and delivers locally.
* **Pricing Structure:** Transparently split into **Item Price (GHS)** and **Shipping, Logistics & Service Margin (GHS)**, manually set by experienced staff based on actual item weight, volume, and delivery destination.
* **Core Deliverables:**
  1. **Public Mobile-First Storefront:** Optimized for Snapchat's in-app browser, featuring past orders, transparent price breakdowns, custom item request intake, and instant Snapchat/WhatsApp contact triggers.
  2. **10-User Restricted Admin Portal:** Invite-only dashboard for up to 10 staff members with two primary listing workflows: **Hybrid 1688 Link Importer** (auto-fetches/translates available product data into an editable draft panel) and **Direct Camera/Photo Upload** (snap photos of unlisted arrived items and publish immediately).

---

## 2. Recommended Tech Stack (Custom Web App)
* **Frontend & Backend:** Next.js (App Router) + TypeScript + Tailwind CSS (fast mobile rendering for Snapchat traffic).
* **Database, Auth & Image Storage:** Supabase (PostgreSQL database, Row-Level Security enforcing the 10-admin cap, and S3-compatible image storage for camera uploads).
* **1688 Hybrid Extraction Service:** Node.js serverless API route using headless browser/proxy parsing + LLM/Translation API to extract product title, images, and specs from Chinese into English, pre-filling the Admin Draft Panel.
* **Hosting & Domain:** Vercel (connected to your existing domain with automatic SSL).

---

## 3. Phased Implementation Plan

### Phase 1: Public Storefront, 10-User Auth & Manual/Camera Listing (Weeks 1–2)
* **Domain & Mobile UI Setup:** Connect custom domain; build ultra-fast mobile product cards displaying photos, English descriptions, specs, **Item Price**, **Shipping + Margin**, and **Local Ghana Delivery Fee**.
* **Snapchat & Custom Sourcing Funnel:** Add sticky Snapchat/WhatsApp contact buttons and a **"Request an Item"** form (customers upload a reference photo/link, describe what they want, and leave their Snapchat handle or phone number).
* **10-User Invite-Only Admin Panel:** Disable public registration. Create an `authorized_admins` table capped at 10 active slots with two roles: `OWNER` (manages user invites/removals) and `STAFF` (creates/edits listings and reviews requests).
* **Camera / Photo Upload & Self-Input Pricing:** Mobile-optimized upload form allowing staff to take photos of unlisted items directly from their phones, paste/type descriptions, and manually enter:
  * Base Item Price (GHS)
  * Estimated Weight (kg) — *for internal tracking*
  * China-to-Ghana Shipping + Profit Fee (GHS)
  * Local Ghana Delivery Fee (GHS)

### Phase 2: Hybrid 1688 Link Importer & Draft Review Panel (Weeks 3–4)
* **1688 URL Ingestion:** Admin pastes a `detail.1688.com` link into the dashboard.
* **Automated Extraction & Translation:** Backend fetches product images, title, and key specifications, translates Chinese text to English, and flags any fields blocked by 1688 anti-bot protections.
* **Side-by-Side Draft Review Panel:** Opens a split/guided editor showing what was pulled automatically alongside manual input boxes so the admin can fill missing specs, upload extra photos if needed, input the self-calculated shipping/margin prices, and publish.

### Phase 3: Operations & Customer Request Management (Week 5)
* **Sourcing Request Inbox:** Admin dashboard view to track incoming customer requests (`NEW`, `QUOTED`, `ORDERED`, `DELIVERED`).
* **Listing Status Badges:** Quick toggles on storefront items (`SOLD / PAST ORDER`, `IN TRANSIT TO GHANA`, `AVAILABLE TO ORDER`).

---

## 4. Database Schema (PostgreSQL / Supabase)

```sql
-- 1. ENUMS
CREATE TYPE admin_role AS ENUM ('OWNER', 'STAFF');
CREATE TYPE listing_status AS ENUM ('PAST_ORDER_SOLD', 'AVAILABLE_TO_ORDER', 'IN_TRANSIT');
CREATE TYPE import_source AS ENUM ('MANUAL_CAMERA', 'HYBRID_1688');
CREATE TYPE request_status AS ENUM ('NEW', 'QUOTED', 'ORDERED', 'COMPLETED', 'DECLINED');

-- 2. AUTHORIZED ADMINS (Hard-capped at 10 users via trigger)
CREATE TABLE authorized_admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    snapchat_handle TEXT,
    role admin_role NOT NULL DEFAULT 'STAFF',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce maximum 10 active admin accounts
CREATE OR REPLACE FUNCTION enforce_max_10_admins()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT COUNT(*) FROM authorized_admins WHERE is_active = TRUE) >= 10 THEN
        RAISE EXCEPTION 'Maximum limit of 10 authorized admin users reached.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_admin_limit
BEFORE INSERT ON authorized_admins
FOR EACH ROW EXECUTE FUNCTION enforce_max_10_admins();

-- 3. PRODUCTS / SHOWCASE LISTINGS
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    specifications JSONB DEFAULT '{}'::jsonb, -- e.g., {"Color": "Black", "Material": "Cotton"}
    category TEXT,
    
    -- Sourcing & Import Metadata
    source_type import_source NOT NULL DEFAULT 'MANUAL_CAMERA',
    source_1688_url TEXT,
    raw_imported_data JSONB, -- Stores raw scraped payload before admin edits
    
    -- Self-Input Pricing Breakdown (in GHS)
    item_price_ghs NUMERIC(10, 2) NOT NULL,
    shipping_and_margin_ghs NUMERIC(10, 2) NOT NULL,
    local_delivery_ghs NUMERIC(10, 2) DEFAULT 0.00,
    total_display_ghs NUMERIC(10, 2) GENERATED ALWAYS AS (
        item_price_ghs + shipping_and_margin_ghs + COALESCE(local_delivery_ghs, 0)
    ) STORED,
    
    -- Internal Logistics Reference
    estimated_weight_kg NUMERIC(6, 2),
    internal_notes TEXT,
    
    -- Visibility & Audit
    status listing_status NOT NULL DEFAULT 'PAST_ORDER_SOLD',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_by UUID REFERENCES authorized_admins(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PRODUCT IMAGES (Supports both 1688 URLs and Phone Camera Uploads)
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. CUSTOM SOURCING REQUESTS (From Snapchat / Website Visitors)
CREATE TABLE customer_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    contact_channel TEXT NOT NULL, -- 'SNAPCHAT', 'WHATSAPP', 'PHONE'
    contact_handle_or_phone TEXT NOT NULL,
    item_description TEXT NOT NULL,
    reference_link TEXT,
    reference_image_url TEXT,
    delivery_location TEXT, -- e.g., 'East Legon, Accra'
    status request_status NOT NULL DEFAULT 'NEW',
    assigned_admin_id UUID REFERENCES authorized_admins(id),
    quoted_item_ghs NUMERIC(10, 2),
    quoted_shipping_margin_ghs NUMERIC(10, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE authorized_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_requests ENABLE ROW LEVEL SECURITY;

-- Public can only view published products and their images
CREATE POLICY "Public read published products" ON products
    FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public read published product images" ON product_images
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM products WHERE products.id = product_images.product_id AND products.is_published = TRUE)
    );

-- Public can submit custom sourcing requests
CREATE POLICY "Public insert customer requests" ON customer_requests
    FOR INSERT WITH CHECK (TRUE);

-- Only active authorized admins can manage products, images, and requests
CREATE POLICY "Admins full access products" ON products
    FOR ALL USING (
        EXISTS (SELECT 1 FROM authorized_admins WHERE id = auth.uid() AND is_active = TRUE)
    );

CREATE POLICY "Admins full access images" ON product_images
    FOR ALL USING (
        EXISTS (SELECT 1 FROM authorized_admins WHERE id = auth.uid() AND is_active = TRUE)
    );

CREATE POLICY "Admins full access requests" ON customer_requests
    FOR ALL USING (
        EXISTS (SELECT 1 FROM authorized_admins WHERE id = auth.uid() AND is_active = TRUE)
    );
```

---

## 5. Hybrid 1688 Draft Panel Workflow
1. **Input:** Admin pastes `https://detail.1688.com/offer/...` and clicks **Fetch Draft**.
2. **Backend Processing:**
   * Extracts product title, gallery images, and SKU attributes.
   * Translates Simplified Chinese (`zh-CN`) to English (`en`).
   * Creates a row in `products` with `is_published = FALSE` and `source_type = 'HYBRID_1688'`.
3. **Admin Review Screen:**
   * **Left Column (Auto-Pulled):** Displays fetched photos (with checkboxes to keep/remove) and translated title/specs.
   * **Right Column (Manual Override & Pricing):** Admin edits any incomplete text, snaps/adds extra local photos if desired, enters **Item Price (GHS)**, **Shipping + Margin (GHS)**, and **Local Delivery (GHS)** based on experience, and clicks **Publish to Storefront**.