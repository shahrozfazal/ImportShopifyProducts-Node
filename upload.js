import fs from "fs";
import csv from "csv-parser";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();


// 🔑 Replace with your Shopify store details
const SHOPIFY_STORE = process.env.SHOPIFY_STORE;
const API_VERSION = process.env.API_VERSION;
const ACCESS_TOKEN = process.env.ACCESS_TOKEN;


// 🛠 Format metafield values correctly
function formatMetafieldValue(value, type) {
  if (!value) return null;

  if (type.startsWith("list.")) {
    // Split CSV values by comma → array → stringify for Shopify
    const arr = value
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v.length > 0);

    return arr.length > 0 ? JSON.stringify(arr) : null;
  }

  return value.trim();
}

// 🛠 Create product in Shopify
async function createProduct(row) {
  const url = `https://${SHOPIFY_STORE}/admin/api/${API_VERSION}/products.json`;

  const productData = {
    title: row["Title"],
    body_html: row["Body (HTML)"],
    vendor: row["Vendor"],
    product_type: row["Type"],
    tags: row["Tags"],
    status: row["Status"] || "draft",
    variants: [
      {
        sku: row["Variant SKU"],
        price: row["Variant Price"],
        inventory_policy: row["Variant Inventory Policy"] || "deny",
        fulfillment_service: row["Variant Fulfillment Service"] || "manual",
        grams: Number(row["Variant Grams"] || 0),
        weight_unit: row["Variant Weight Unit"] || "g",
      },
    ],
    images: row["Image Src"] ? [{ src: row["Image Src"] }] : [],
  };

  // 1️⃣ Create product
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "X-Shopify-Access-Token": ACCESS_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ product: productData }),
  });

  if (!response.ok) {
    console.error("❌ Error creating product:", await response.text());
    return;
  }

  const data = await response.json();
  const productId = data.product.id;
  console.log("✅ Created product:", data.product.title, "ID:", productId);

  // 2️⃣ Add metafields
  for (const key in row) {
    if (key.startsWith("product.metafields.")) {
      const parts = key.split(".");
      const namespace = parts[2]; // e.g. "custom"
      const metafieldKey = parts[3]; // e.g. "band"
      const value = row[key];

      if (!value) continue;

      // Decide metafield type
      const type =
        metafieldKey === "band"
          ? "list.single_line_text_field"
          : "single_line_text_field";

      const formattedValue = formatMetafieldValue(value, type);

      if (!formattedValue) {
        console.warn(`⚠️ Skipping blank metafield ${namespace}.${metafieldKey}`);
        continue;
      }

      const metafieldUrl = `https://${SHOPIFY_STORE}/admin/api/${API_VERSION}/products/${productId}/metafields.json`;

      const metafieldData = {
        metafield: {
          namespace,
          key: metafieldKey,
          type,
          value: formattedValue, // ✅ already JSON string if list
        },
      };

      const metaResponse = await fetch(metafieldUrl, {
        method: "POST",
        headers: {
          "X-Shopify-Access-Token": ACCESS_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metafieldData),
      });

      if (!metaResponse.ok) {
        console.error(
          `❌ Error adding metafield ${namespace}.${metafieldKey}:`,
          await metaResponse.text()
        );
      } else {
        console.log(
          `✨ Added metafield ${namespace}.${metafieldKey} =`,
          formattedValue
        );
      }
    }
  }
}

// 📂 Read CSV and process rows
const rows = [];

fs.createReadStream("products.csv")
  .pipe(csv())
  .on("data", (row) => rows.push(row))
  .on("end", async () => {
    console.log(`📦 Found ${rows.length} products in CSV...`);
    for (const row of rows) {
      await createProduct(row);
    }
    console.log("🎉 All products uploaded!");
  });
