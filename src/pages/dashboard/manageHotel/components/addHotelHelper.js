import * as z from "zod";

export const availableFacilitiesList = [
  "Free Wi-Fi",
  "Swimming Pool",
  "Private Pool",
  "Fitness Center",
  "Spa",
  "Restaurant",
  "Bar",
  "Room Service",
  "Beach Access",
  "Kids Club",
  "Free Parking",
];

export const GALLERY_CATEGORIES = [
  "Videos",
  "Hotel",
  "Rooms",
  "Suite",
  "Restaurant",
  "Bar",
  "Breakfast",
  "Family",
  "Weddings",
  "Meetings and events",
  "Services",
  "Hotel advantages",
  "Spa",
];

export const categoryMap = {
  Videos: "VIDEOS",
  Hotel: "HOTEL",
  Rooms: "ROOMS",
  Suite: "SUITE",
  Restaurant: "RESTAURANT",
  Bar: "BAR",
  Breakfast: "BREAKFAST",
  Family: "FAMILY",
  Weddings: "WEDDINGS",
  "Meetings and events": "MEETINGS_AND_EVENTS",
  Services: "SERVICES",
  "Hotel advantages": "HOTEL_ADVANTAGES",
  Spa: "SPA",
};

export const getBackendCategoryKey = (uiTab) => {
  return (categoryMap[uiTab] || "HOTEL").toUpperCase();
};

export const isCategoryMatch = (imgCat, uiTab) => {
  if (!imgCat) return uiTab.toLowerCase() === "hotel";
  const imgCatUpper = imgCat.toUpperCase();
  const targetCatUpper = getBackendCategoryKey(uiTab);
  return imgCatUpper === targetCatUpper || imgCatUpper === uiTab.toUpperCase();
};

export const hotelSchema = z.object({
  title: z.string().min(1, "Hotel title is required"),
  starNum: z.number().min(1).max(5),
  priceNum: z.string().min(1, "Starting price is required"),
  location: z.string().min(1, "Location is required"),
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  image: z.string().min(1, "Cover image is required"),
  video: z.string().optional().default(""),
  description: z.string().min(1, "Description is required"),
  highlights: z.string().default(""),
  facilities: z.array(z.string()).default([]),
  gallery: z
    .array(
      z.object({
        url: z.string(),
        category: z.string(),
      }),
    )
    .default([]),
  rooms: z.array(z.any()).default([]),
  available: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  featuredPackages: z.array(z.string()).default([]),
  bestFor: z.union([z.string(), z.array(z.string())]).default([]),
  addOns: z
    .array(
      z.object({
        id: z.string().optional(),
        name: z.string().default(""),
        price: z.string().default(""),
        minPax: z.string().default("1"),
        imageUrl: z.string().default(""),
      }),
    )
    .default([]),
  reviewScore: z.string().optional().default(""),
  reviewCount: z.string().optional().default(""),
  ratingLabel: z.string().optional().default(""),
});

export const mapRoomToFormData = (savedRoom) => {
  const formData = new FormData();
  formData.append("name", savedRoom.name);

  const slug = savedRoom.name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
  formData.append("slug", slug);
  formData.append("description", savedRoom.description || "");
  formData.append("pricePerNight", String(savedRoom.price));
  formData.append("basePrice", String(savedRoom.price));
  formData.append(
    "discountPrice",
    String(
      savedRoom.discountPrice !== undefined &&
        savedRoom.discountPrice !== null &&
        String(savedRoom.discountPrice).trim() !== ""
        ? savedRoom.discountPrice
        : savedRoom.price,
    ),
  );
  formData.append("taxPerNight", "0");

  const sizeLabel = savedRoom.size ? `${savedRoom.size}m²` : "";
  formData.append("roomSize", sizeLabel);
  formData.append("sizeLabel", sizeLabel);
  formData.append("sizeSqm", String(savedRoom.size || 0));

  formData.append("bedType", "King");
  formData.append("bedCount", String(savedRoom.bedInfo || 1));
  formData.append(
    "bedInformation",
    `${savedRoom.bedInfo || 1} King size bed(s)`,
  );

  const viewType =
    savedRoom.tags && savedRoom.tags.length > 0
      ? savedRoom.tags[0]
      : "Ocean View";
  formData.append("viewType", viewType);

  formData.append("bathrooms", String(savedRoom.baths || 1));
  const maxCap = savedRoom.maxCapacity || savedRoom.capacity || 3;
  formData.append("maxCapacity", String(maxCap));

  const adults =
    savedRoom.maxAdults !== undefined && savedRoom.maxAdults !== ""
      ? savedRoom.maxAdults
      : Number(maxCap) > 1
      ? Number(maxCap) - 1
      : 1;
  const children =
    savedRoom.maxChildren !== undefined && savedRoom.maxChildren !== ""
      ? savedRoom.maxChildren
      : 0;

  formData.append("maxAdults", String(adults));
  formData.append("maxChildren", String(children));
  formData.append(
    "totalInventory",
    String(savedRoom.roomsLeft || savedRoom.totalInventory || 5),
  );

  const alertLabel = savedRoom.roomsLeft
    ? `Only ${savedRoom.roomsLeft} rooms left`
    : "Only 2 rooms left";
  formData.append("roomsLeftAlert", alertLabel);

  const tagsArr = Array.isArray(savedRoom.tags) ? savedRoom.tags : [];
  formData.append("tags", tagsArr.join(","));
  formData.append("amenityIds", JSON.stringify([]));

  // API expects comma-separated text; backend turns them into arrays in facilityGroups
  const features = Array.isArray(savedRoom.features) ? savedRoom.features : [];
  const foodBeverage = savedRoom.foodBeverage || [];
  const bathroomFacilities =
    savedRoom.bathroomFacilities || savedRoom.bathroom || [];
  const mediaTechnology =
    savedRoom.mediaTechnology || savedRoom.mediaTech || [];
  const serviceEquipment = savedRoom.serviceEquipment || [];

  formData.append("features", JSON.stringify(features));
  formData.append("foodBeverage", foodBeverage.join(", "));
  formData.append("bathroomFacilities", bathroomFacilities.join(", "));
  formData.append("mediaTechnology", mediaTechnology.join(", "));
  formData.append("serviceEquipment", serviceEquipment.join(", "));

  // Send display names (backend slugifies + matches by name). Pre-slugifying
  // broke name lookup and dropped catalog misses (Private Deck, Sea View, …).
  const amenities = [
    ...features,
    ...foodBeverage,
    ...bathroomFacilities,
    ...mediaTechnology,
    ...serviceEquipment,
  ];
  const amenitySlugs = [
    ...new Set(amenities.map((a) => String(a || "").trim()).filter(Boolean)),
  ];
  formData.append("amenitySlugs", amenitySlugs.join(","));

  formData.append("breakfastIncluded", "true");
  formData.append("freeCancellation", "true");
  formData.append("isMemberDeal", "false");
  formData.append("smokingAllowed", "false");

  // Postman PUT /api/v1/rooms/:id — only send imageUrl when photos actually changed.
  // No image change → omit image fields so existing files stay untouched.
  const imagesChanged = Boolean(savedRoom.imagesChanged);
  const existingImages = Array.isArray(savedRoom.existingImages)
    ? savedRoom.existingImages.filter(Boolean)
    : [];
  const newFiles =
    imagesChanged &&
    Array.isArray(savedRoom.imageFiles) &&
    savedRoom.imageFiles.length > 0
      ? savedRoom.imageFiles
      : [];

  if (imagesChanged) {
    formData.append("existingImageUrls", JSON.stringify(existingImages));
    existingImages.forEach((url) => {
      formData.append("existingImages", url);
    });
    newFiles.forEach((file) => {
      formData.append("imageUrl", file);
    });
  }

  return formData;
};

export const mapHotelFormToFormData = (data, base64ToFileFn) => {
  const formData = new FormData();

  formData.append("name", data.title);
  formData.append("starRating", String(data.starNum));
  formData.append("startingPrice", String(data.priceNum));
  if (data.reviewScore !== undefined && data.reviewScore !== null && String(data.reviewScore).trim() !== "") {
    formData.append("reviewScore", String(data.reviewScore));
  }
  if (data.reviewCount !== undefined && data.reviewCount !== null && String(data.reviewCount).trim() !== "") {
    formData.append("reviewCount", String(data.reviewCount));
  }
  if (data.ratingLabel !== undefined && data.ratingLabel !== null && String(data.ratingLabel).trim() !== "") {
    formData.append("ratingLabel", String(data.ratingLabel));
  }
  formData.append(
    "availabilityStatus",
    data.available ? "AVAILABLE" : "UNAVAILABLE",
  );
  formData.append("description", data.description || "");
  formData.append("location", data.location || "");
  formData.append("city", data.city || "");
  formData.append("country", data.country || "");

  const highlightsArr =
    typeof data.highlights === "string"
      ? data.highlights
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : Array.isArray(data.highlights)
        ? data.highlights.map((item) => String(item).trim()).filter(Boolean)
        : [];
  // Postman: form-data key "whyBookWithUs" = comma-separated text
  // Backend returns whyBookWithUs as string[]
  const whyBookWithUs = highlightsArr.join(",");
  formData.append("whyBookWithUs", whyBookWithUs);
  console.log("--- whyBookWithUs (POST form-data) ---", whyBookWithUs);

  if (data.tagIds) {
    const ids = Array.isArray(data.tagIds) ? data.tagIds.join(",") : data.tagIds;
    formData.append("tagIds", ids);
  }
  const bestForArr =
    typeof data.bestFor === "string"
      ? data.bestFor
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : Array.isArray(data.bestFor)
        ? data.bestFor
        : [];
  const bestForSlugs = bestForArr
    .map((name) =>
      String(name)
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, ""),
    )
    .join(",");
  formData.append("bestFor", bestForSlugs);
  formData.append("bestForSlugs", bestForSlugs);

  const featuredPackageOptions = {
    featured: "Packages of the Month",
    "best-hotel-of-the-month": "Best Hotel of the Month",
    "beachfront-resort": "Beachfront Resort",
    "family-resort": "Family Resort",
  };
  const featuredPackageSlugs = (data.featuredPackages || []).filter(Boolean);
  const isFeatured =
    featuredPackageSlugs.includes("featured") || Boolean(data.isFeatured);
  formData.append("isFeatured", String(isFeatured));

  const featuredPackageTags = featuredPackageSlugs
    .filter((slug) => slug !== "featured")
    .map((slug) => ({
      name: featuredPackageOptions[slug] || slug,
      slug,
      category: "featured_package",
    }));

  const bestForTags = bestForArr.map((name) => ({
    name,
    slug: String(name).toLowerCase().replace(/\s+/g, "-"),
    category: "best_for",
  }));
  formData.append(
    "tags",
    JSON.stringify([...bestForTags, ...featuredPackageTags]),
  );
  formData.append(
    "featuredPackages",
    JSON.stringify(
      featuredPackageSlugs.map((slug) => ({
        name: featuredPackageOptions[slug] || slug,
        slug,
      })),
    ),
  );
  formData.append(
    "badges",
    JSON.stringify(
      featuredPackageSlugs
        .filter((slug) => slug !== "featured")
        .map((slug) => featuredPackageOptions[slug] || slug),
    ),
  );

  const slugMap = {
    "Free Wi-Fi": "free-wifi",
    "Free WiFi": "free-wifi",
    "Wi-Fi": "free-wifi",
    "Swimming Pool": "swimming-pool",
    "Giant Swimming Pools": "swimming-pool",
    "Fitness Center": "fitness-center",
    "Fitness center": "fitness-center",
    Spa: "spa",
    Restaurant: "restaurant",
    Bar: "bar",
    "Room Service": "room-service",
    "Beach Access": "beach-access",
    "Kids Club": "kids-club",
    "Free Parking": "free-parking",
    "Car park": "car-park",
    "Private Pool": "private-pool",
    "Non-smoking rooms": "non-smoking-rooms",
    "Pets allowed": "pets-allowed",
    "Pets not allowed": "pets-not-allowed",
    "Wheelchair accessible": "wheelchair-accessible",
  };

  const facilitySlugsArr = (data.facilities || []).map((fac) => {
    const raw = String(fac || "").trim();
    if (!raw) return "";
    if (slugMap[raw]) return slugMap[raw];
    const asSlug = raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const compact = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
    const aliases = {
      wifi: "free-wifi",
      "wi-fi": "free-wifi",
      "free-wi-fi": "free-wifi",
      freewifi: "free-wifi",
      swimmingpool: "swimming-pool",
      fitnesscenter: "fitness-center",
    };
    return aliases[asSlug] || aliases[compact] || asSlug;
  });

  formData.append(
    "facilitySlugs",
    [...new Set(facilitySlugsArr)].filter(Boolean).join(","),
  );

  const filteredAddOns = (Array.isArray(data.addOns) ? data.addOns : []).filter(
    (a) => a?.name && String(a.name).trim() !== "",
  );

  if (filteredAddOns.length === 0) {
    formData.append("addOns", "[]");
  } else {
    filteredAddOns.forEach((a, i) => {
      formData.append(`addOns[${i}][name]`, String(a.name).trim());
      formData.append(
        `addOns[${i}][price]`,
        String(Number.parseFloat(a.price) || 0),
      );
      formData.append(
        `addOns[${i}][minPax]`,
        String(Math.max(1, Number(a.minPax) || 1)),
      );

      const imageUrl = a.imageUrl || "";
      if (imageUrl.startsWith("data:")) {
        const fileObj = base64ToFileFn(imageUrl, `addon_${i}.png`);
        if (fileObj) {
          formData.append(`addOns[${i}][image]`, fileObj);
        }
      } else if (imageUrl) {
        formData.append(`addOns[${i}][imageUrl]`, imageUrl);
      }
    });
  }

  if (data.image) {
    if (data.image.startsWith("data:")) {
      const fileObj = base64ToFileFn(data.image, "cover_image.png");
      if (fileObj) formData.append("coverImageUrl", fileObj);
    } else {
      formData.append("coverImageUrl", data.image);
    }
  }

  if (data.videoFile instanceof File) {
    formData.append("videoUrl", data.videoFile);
  } else if (data.video) {
    if (data.video.startsWith("data:")) {
      const fileObj = base64ToFileFn(data.video, "video.mp4");
      if (fileObj) formData.append("videoUrl", fileObj);
    } else if (!data.video.startsWith("blob:")) {
      formData.append("videoUrl", data.video);
    }
  }

  if (data.gallery && data.gallery.length > 0) {
    data.gallery.forEach((img, idx) => {
      const urlStr = img.url;
      const cat = img.category || "Hotel";
      const catUpper = cat.toUpperCase().replace(/\s+/g, "_");
      const formKey = `images${catUpper}`;
      const isVideo = catUpper === "VIDEOS";
      const ext = isVideo ? "mp4" : "png";

      if (urlStr.startsWith("data:")) {
        const fileObj = base64ToFileFn(
          urlStr,
          `gallery_${catUpper.toLowerCase()}_${idx}.${ext}`,
        );
        if (fileObj) {
          formData.append(formKey, fileObj);
        }
      }
    });
  }

  return formData;
};
