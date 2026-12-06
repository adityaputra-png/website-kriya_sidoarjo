ALTER TABLE seller_applications
  ADD COLUMN product_photo MEDIUMBLOB NULL AFTER portfolio_url,
  ADD COLUMN product_photo_mime VARCHAR(80) NULL AFTER product_photo;
