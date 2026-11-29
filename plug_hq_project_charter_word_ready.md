# PROJECT CHARTER & TECHNICAL SPECIFICATION
**Project Name:** Plug HQ Web Platform & Sourcing Portal  
**Business Model:** China-to-Ghana Retail & Custom Procurement (1688.com Sourcing)  
**Primary Traffic Channel:** Snapchat & Direct Social Messaging  

---

## 1. Business Overview & Objectives
Plug HQ sources requested items from suppliers in China via the **1688 app**, consolidates and ships them to Ghana, and completes final delivery to customers. 

The goal of this web platform is twofold:
1. **Showcase & Trust Building:** Display previously ordered and delivered items with transparent, two-part pricing (**Item Cost** vs. **Shipping & Service Margin** + **Local Delivery**) so visitors see real proof of delivery.
2. **Lead Capture & Streamlined Operations:** Convert Snapchat traffic into custom sourcing requests while giving up to **10 authorized team members** a fast mobile-friendly admin panel to publish listings via **Hybrid 1688 Link Import** or **Direct Phone Camera Upload**.

---

## 2. Core Functional Requirements

### 2.1 Public Storefront (Customer-Facing)
* **Mobile-First Performance:** Designed specifically for Snapchat's in-app browser with compressed images and fast mobile data loading.
* **Product Showcase Cards:**
  * High-resolution image carousel.
  * Clear English title, description, and product specifications.
  * **Transparent Pricing Display (GHS):**
    * *Item Price:* `GHS XX.00`
    * *China-to-Ghana Shipping & Service Fee:* `GHS XX.00`
    * *Local Delivery Fee (Optional/Location-based):* `GHS XX.00`
    * *Total Estimated Cost:* `GHS XX.00`
  * Status indicator (*Previously Sold*, *In Transit*, or *Available to Order*).
* **Custom Sourcing Request Portal:**
  * Interactive form allowing customers to upload a photo or paste a link of any item not currently on the website.
  * Captures customer's **Snapchat handle**, **WhatsApp number**, item notes, and Ghana delivery location.
* **Direct Contact Bar:** One-tap links to add/message Plug HQ on Snapchat, open WhatsApp chat with pre-filled item details, or place a phone call.

### 2.2 Restricted Admin Panel (Maximum 10 Authorized Users)
* **Strict Access Control:** Public registration is disabled. A database-level constraint enforces a hard limit of **10 active admin accounts**.
* **Role Hierarchy:**
  * **Owner:** Can invite, suspend, or remove team members (up to the 10-user ceiling) and manage all listings.
  * **Staff:** Can create/edit product listings, use the 1688 importer, upload camera photos, and manage incoming customer requests.
* **Dual Listing Creation Workflows:**
  1. **Hybrid 1688 Link Importer + Draft Review Panel:**
     * Staff paste a 1688 product URL.
     * The system automatically extracts product photos, title, and specifications and translates them from Chinese to English.
     * Results open in an editable **Draft Panel** where staff can complete any fields blocked by 1688, refine descriptions, and enter pricing before publishing.
  2. **Direct Camera / Photo Uploader (For Unlisted Orders):**
     * Staff take photos of arrived items directly from their smartphone camera (or upload from gallery), paste/type the description and specs, and publish immediately.
* **Self-Input Pricing Module:**
  * Because shipping costs vary by item weight, dimensions, and packaging, staff manually input the **Item Price (GHS)**, **Shipping + Profit Margin (GHS)**, and **Local Delivery Fee (GHS)** using their experience from past deliveries, with an optional internal weight field (`kg`) for record-keeping.

---

## 3. System Architecture & Database Summary

| Component | Technology Choice | Purpose |
| :--- | :--- | :--- |
| **Web Application** | Next.js (React) + Tailwind CSS | Fast, mobile-first storefront and responsive admin panel |
| **Database & Auth** | Supabase (PostgreSQL) | Stores products, requests, and enforces the 10-admin user cap |
| **Media Storage** | Supabase Storage / S3 | Hosts smartphone camera uploads and cached 1688 product photos |
| **1688 Hybrid Engine** | Node.js Parser + Translation API | Extracts 1688 metadata and translates Chinese specs to English |
| **Hosting & SSL** | Vercel + Custom Domain | Connects to your existing domain with automatic HTTPS security |

---

## 4. Delivery Roadmap

* **Milestone 1 — Core Storefront & 10-User Admin (Weeks 1–2):** Domain connection, mobile catalog, Snapchat/WhatsApp contact integration, custom item request form, 10-user invite-only login, camera photo uploader, and self-input pricing fields.
* **Milestone 2 — Hybrid 1688 Importer (Weeks 3–4):** 1688 URL extraction pipeline, Chinese-to-English auto-translation, and the side-by-side Draft Review Panel for manual completion before publishing.
* **Milestone 3 — Request Management & Launch Polish (Week 5):** Admin request tracking inbox (`New`, `Quoted`, `Ordered`, `Delivered`), image compression optimization, and team onboarding.