
# Shopify Product + Metafield Importer

This tool allows you to import simple products from a CSV file into your Shopify store. Along with basic product details, it also supports importing product metafield values.

## Features

* Imports products from a CSV file.
* Creates products with details such as title, vendor, type, tags, variants, and images.
* Supports metafields in the CSV file using the format `product.metafields.namespace.key`.
* Handles both single-line text metafields and list metafields.
* Skips blank metafield values automatically.

## Requirements

* Node.js version 18 or higher.
* A Shopify store with API access enabled.
* A Shopify private or custom app with permissions to write products and metafields.

## Setup

1. Save the script in your project folder.
2. Install the required dependencies using npm.
3. Create an `.env` file in the root directory and add your Shopify store URL, API version, and access token.
4. Prepare a `products.csv` file containing product details and optional metafield columns.

## Usage

* Run the script from the command line.
* The script will read your CSV file, create products in Shopify, and then add the metafields to each product.

## Notes

* Products are created as draft by default. You can change the status in the CSV file to make them active.
* The script currently guesses metafield types based on the field key. You can adjust this logic in the code if needed.
* If importing a large number of products, be mindful of Shopify API rate limits.

## Example Flow

1. Script reads your CSV file.
2. A product is created in Shopify.
3. Metafields for that product are added.
4. Success and error messages are logged in the console.

