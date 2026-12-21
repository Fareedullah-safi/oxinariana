/*
 =============================================
 KLINIKO CMS - SECTION CONFIGURATION
 =============================================

 Total sections: 13 (including Photo Albums, Navbar, & Footer)

 Rules:
 - RichTextEditor for display text.
 - Regular inputs for structured values.
 - Cloudinary widget for images.
 - Cloudinary gallery for photo collections.
 - English is required where specified.
 - Dari and Pashto are supported for multilingual display.

 This configuration is shared by:
 - Admin editor
 - Server-side validation
 - Dynamic API
*/

// =============================================
// FIELD HELPERS
// =============================================

// Rich text field.
// Use required = false for optional text.
const rich = (key, label, required = true) => ({
  key,
  label,
  type: "rich",
  required,
});

// Structured input.
// Used for URLs, icons, dates, numbers,
// phone numbers, and email addresses.
const text = (key, label, type = "text") => ({
  key,
  label,
  type,
  required: false,
});

// Cloudinary single image field.
// The editor stores both URL and publicId.
const image = (key, label) => ({
  key,
  label,
  type: "image",
  required: false,
});

// Cloudinary multi-image gallery field.
// Stores an array of { url, publicId } image objects.
const gallery = (key, label) => ({
  key,
  label,
  type: "gallery",
  required: false,
});

// =============================================
// ALL KLINIKO SECTIONS
// =============================================

export const SECTIONS = {
  // ==========================================
  // 1. HERO SECTION
  // ==========================================

  hero: {
    name: "Hero",

    fields: [
      rich("badge", "Small Heading", false),
      rich("title", "Main Heading"),
      rich("description", "Description"),
      rich("buttonText", "Button Text", false),

      text("buttonLink", "Button Link"),

      image("mainImage", "Doctor Image"),

      text("videoLink", "Video URL"),
    ],
  },

  // ==========================================
  // 2. ABOUT KLINIKO
  // ==========================================

  about: {
    name: "About Kliniko",

    fields: [
      rich("badge", "Section Label", false),
      rich("title", "Section Title"),
      rich("description", "Description"),

      rich("experienceNumber", "Experience Number", false),

      rich("experienceLabel", "Experience Label", false),

      rich("buttonText", "Button Text", false),

      text("buttonLink", "Button Link"),

      image("Left", "Left Image"),
      image("RightImage", "Right Image"),
      image("detailsBanner", "About Page Banner Image"),
      rich("fullDescription", "Full Clinic Description — About Page", false),
    ],
  },

  // ==========================================
  // 3. SERVICES
  // ==========================================

  services: {
    name: "Services",

    fields: [
      rich("badge", "Section Label", false),
      rich("title", "Section Title"),
      rich("bannerHeading", "Services Page Banner Heading", false),
      image("detailsBanner", "Services Page Banner Image"),
      rich("sidebarTitle", "Service Details Sidebar Heading", true),
    ],

    cardName: "Service",

    cardFields: [
      rich("title", "Service Title"),
      rich("description", "Service Short Description"),
      image("image", "Service Card Thumbnail Image"),
      image("image-services-details", "Service Detail Page Banner / Image"), // Dedicated detail image
      text("link", "Service Link"),
      rich("services-details-description", "Full Service Description", true),
    ],
  },

  // ==========================================
  // 4. WHY CHOOSE US
  // ==========================================

  "why-choose": {
    name: "Why Choose Us",

    fields: [
      // Section heading
      rich("badge", "Section Subtitle", false),
      rich("title", "Section Title"),
      rich("description", "Section Description"),

      // Statistic 1 - Doctors
      text("stat1Title", "Statistic 1 Title"),
      text("stat1Value", "Statistic 1 Value"),

      // Statistic 2 - Patients
      text("stat2Title", "Statistic 2 Title"),
      text("stat2Value", "Statistic 2 Value"),

      // Statistic 3
      text("stat3Title", "Statistic 3 Title"),
      text("stat3Value", "Statistic 3 Value"),

      // Statistic 4
      text("stat4Title", "Statistic 4 Title"),
      text("stat4Value", "Statistic 4 Value"),

      // Main section image
      image("image", "Section Image"),
    ],

    cardName: "Feature",

    cardFields: [
      image("icon", "Feature Icon Image"),
      rich("title", "Feature Title"),
      rich("description", "Feature Description"),
    ],
  },

  // ==========================================
  // 5. EXPERT DOCTORS
  // ==========================================

  doctors: {
    name: "Expert Doctors",

    fields: [
      rich("title", "Section Title"),
      rich("bannerHeading", "Doctors Page Banner Heading", false),
      image("detailsBanner", "Doctors Banner Image"),
    ],

    cardName: "Doctor",

    cardFields: [
      rich("name", "Doctor Name"),
      rich("specialty", "Doctor Specialty"),
      image("image", "Doctor Photo"),
      text("link", "Profile Link"),

      text("phone", "Public Office Phone"),
      text("email", "Public Office Email"),
      rich("experience", "Experience", false),
      rich("availability", "Availability / Office Hours", false),

      rich("summary", "Professional Summary", false),
      rich("specializations", "Specializations Description", false),
      rich("specializationList", "Specializations List", false),

      rich("skill1Name", "Skill 1 Name", false),
      text("skill1Percent", "Skill 1 Percentage"),
      rich("skill2Name", "Skill 2 Name", false),
      text("skill2Percent", "Skill 2 Percentage"),
      rich("skill3Name", "Skill 3 Name", false),
      text("skill3Percent", "Skill 3 Percentage"),
      rich("skill4Name", "Skill 4 Name", false),
      text("skill4Percent", "Skill 4 Percentage"),

      text("facebook", "Facebook URL"),
      text("twitter", "Twitter / X URL"),
      text("linkedin", "LinkedIn URL"),
      text("whatsapp", "WhatsApp URL"),
      text("instagram", "Instagram URL"),
      text("website", "Website URL"),
    ],
  },

  // ==========================================
  // 6. CASE STUDIES
  // ==========================================

  "case-study": {
    name: "Case Studies",

    fields: [
      rich("badge", "Section Label", false),
      rich("title", "Section Title"),
    ],

    cardName: "Case Study",

    cardFields: [
      rich("title", "Case Title"),
      rich("category", "Category", false),
      image("image", "Case Image"),
      text("link", "Details Link"),
    ],
  },

  // ==========================================
  // 7. APPOINTMENT
  // ==========================================

  appointment: {
    name: "Appointment",

    fields: [
      rich("badge", "Section Label", false),
      rich("title", "Section Title"),
      rich("buttonText", "Button Text", false),

      // Phone must remain usable for tel: links.
      text("phone", "Contact Phone", "tel"),

      text("videoLink", "Video URL"),

      image("image", "Thumbnail Image"),
    ],
  },

  // ==========================================
  // 8. TESTIMONIALS
  // ==========================================

  testimonials: {
    name: "Testimonials",

    fields: [
      rich("badge", "Section Label", false),
      rich("title", "Section Title"),
    ],

    cardName: "Testimonial",

    cardFields: [
      rich("name", "Patient Name"),
      rich("review", "Patient Review"),

      // Rating must remain a numeric value.
      text("rating", "Rating", "number"),

      image("image", "Patient Image"),
    ],
  },

  // ==========================================
  // 9. BLOG & NEWS
  // ==========================================

  blog: {
    name: "Blog & News",

    fields: [
      rich("badge", "Section Label", false),
      rich("title", "Section Title"),
      image("detailsBanner", "Blog & Blog Details Banner Image"),
      text("btnUrl", "View All News Link"),
    ],

    cardName: "Article",

    cardFields: [
      rich("title", "Article Title"),
      rich("author", "Author", false),
      text("date", "Publication Date", "date"),
      image("image", "Article Card Image"),

      text("slug", "Article Slug (example: why-preventive-care-matters-most)"),
      image("image-Blog-details", "Blog Detail Image"),
      rich("Blog-details-title", "Blog Detail Title", false),
      rich("Blog-details-description", "Full Blog Description", true),

      text("link", "Article Link"),
    ],
  },

  // ==========================================
  // 10. DEPARTMENTS
  // ==========================================

  departments: {
    name: "Departments",

    fields: [
      rich("bannerHeading", "Departments Page Heading", false),
      image("detailsBanner", "Departments Page Banner Image"),
    ],

    cardName: "Department",

    cardFields: [
      rich("title", "Department Title"),
      text("slug", "Department URL Slug"),
      { ...image("image", "Department Image"), required: true },
      rich("shortDescription", "Department Subtitle"),
      rich("description", "Full Department Description"),
    ],
  },

  // ==========================================
  // 11. PHOTO ALBUMS & GALLERY
  // ==========================================

  albums: {
    name: "Photo Albums",

    fields: [
      image("bannerImage", "Banner Image"),
      rich("title", "Page Title"),
      rich("sub-title", "Page Subtitle", false),
    ],

    cardName: "Album",

    cardFields: [
      image("coverImage", "Cover Image"),
      rich("title", "Album Title"),
      rich("subtitle", "Album Subtitle", false),
      gallery("images", "Album Photos"),
    ],
  },
  // ==========================================
  // 12. NAVBAR
  // ==========================================

  navbar: {
    name: "Navbar",

    fields: [
      image("logo", "Website Logo"),
      rich("title", "Website Name", false),

      rich("searchTitle", "Search Title", false),
      rich("searchSubtitle", "Search Subtitle", false),
      rich("searchPlaceholder", "Search Placeholder", false),

      rich("appointmentText", "Appointment Button Text", false),
      text("appointmentLink", "Appointment Button URL"),
    ],

    cardName: "Menu",

    cardFields: [
      rich("label", "Menu Name"),
      text("link", "Menu URL"),
      text("parentId", "Parent Menu ID"),
      text("hasDropdown", "Enable Dropdown"),
      text("showInFooter", "Show in Footer"),
    ],
  },

  // ==========================================
  // 13. FOOTER
  // ==========================================

  // Lib/Kliniko/sections.js (Only the footer section portion)

  // Lib/Kliniko/sections.js (Footer section portion)

  footer: {
    name: "Footer & Contact Info",

    fields: [
      // image("logo", "Footer Logo"),

      // rich("brand", "Website Name", false),
      rich("description", "Footer Description", false),

      // --- Footer Contact Fields ---
      rich("address", "Footer Address", false),
      rich("emailLabel", "Footer Email Heading", false),
      rich("email", "Footer Email Address", false),
      rich("phoneLabel", "Footer Phone Heading", false),
      rich("phone", "Footer Phone Number", false),

      rich("servicesTitle", "Services Column Heading", false),
      rich("linksTitle", "Useful Links Column Heading", false),

      rich("newsletterTitle", "Newsletter Heading", false),
      rich("newsletterDescription", "Newsletter Description", false),
      rich("newsletterPlaceholder", "Newsletter Email Placeholder", false),
      rich("subscribeText", "Subscribe Button Text", false),

      // --- Contact Page Banner Image ---
      image("contactBannerImage", "Contact Page Banner Image"),

      // --- Contact Page Specific Fields ---
      rich("contactAddressLabel", "Contact Page Address Heading", false),
      rich("contactAddress", "Contact Page Address", false),

      rich("contactPhoneLabel", "Contact Page Phone Heading", false),
      rich("contactPhone", "Contact Page Phone Number", false),

      rich("contactEmailLabel", "Contact Page Email Heading", false),
      rich("contactEmail", "Contact Page Email Address", false),

      text("mapEmbedUrl", "Contact Page Clinic Map Embed URL"),
    ],
  },
};

// =============================================
// OPTIONAL SHARED HELPERS
// =============================================

// Find a section safely.
export function getSectionConfig(section) {
  return Object.prototype.hasOwnProperty.call(SECTIONS, section)
    ? SECTIONS[section]
    : null;
}

// Used by model or API route validation.
export const SECTION_KEYS = Object.keys(SECTIONS);

// Check whether a section supports cards.
export function hasSectionCards(section) {
  const config = getSectionConfig(section);

  return Array.isArray(config?.cardFields);
}

// All supported languages.
// Includes English, Dari, and Pashto.
export const CONTENT_LANGUAGES = ["en", "fa", "ps"];

export const DEFAULT_LANGUAGE = "en";

export const ENABLE_DARI_EDITOR = true;
