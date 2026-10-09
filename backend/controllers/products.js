import cloudinary from '../services/CloudImageUploadService.js';
import Product from '../model/products.js';
import fs from 'fs/promises'


export const HandleCreateProduct =  async(req, res) => {
    try {
        const {name, sku, description, price, compareAtPrice, cost, stockQuantity, lowStockThreshold, status, category, brand, featured, tags} = req.body;

        if(!req.user.id) return res.status(401).json({message: 'unauthorized to create product.'});

        if(!req.file) return res.status(400).json({message: "product image is required"});

        const existingProduct = await Product.findOne({
            $or: [{ sku }, { name }]
        });

        if(existingProduct) return res.status(400).json({message: "Product with this SKU or NAME already exists"});

        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'northstar/products',
        })

        await Product.create({
            name,
            sku,
            description,
            discountPrice: compareAtPrice,
            price,
            cost,
            stock: stockQuantity,
            lowStockThreshold,
            status,
            category,
            brand,
            featured,
            tags: JSON.parse(tags),
            imageUrl: result.secure_url,
            imagePublicId: result.public_id,
            createdBy: req.user.id
        })


        await fs.unlink(req.file.path);

        return res.status(201).json({
            message: "product created successfully.",
        });

    } catch (error) {
        console.error('Create product error: ', error);

        //cleanup even when something fails.
        if(req.file?.path){
            try {
                await fs.unlink(req.file.path)
            } catch (cleanupError) {   
                console.error('Temporary file cleanup failed: ', cleanupError);
            }
        }

        return res.status(500).json({
            message: "Failed to create product"
        })
    }


}

export const HandleUpdateProduct =  async (req, res) => {
    try {
      const { id } = req.params;

      if (!req.user?.id) {
        return res.status(401).json({
          message: "Unauthorized to update product.",
        });
      }

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          message: "Product not found.",
        });
      }

      const allowedFields = [
        "name",
        "sku",
        "description",
        "price",
        "cost",
        "status",
        "category",
        "brand",
        "featured",
        "tags",
      ];

      const updates = {};

      // Normal fields
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      // Frontend → MongoDB field mapping
      if (req.body.compareAtPrice !== undefined) {
        updates.discountPrice =
          req.body.compareAtPrice === ""
            ? 0
            : Number(req.body.compareAtPrice);
      }

      if (req.body.stockQuantity !== undefined) {
        updates.stock =
          req.body.stockQuantity === ""
            ? 0
            : Number(req.body.stockQuantity);
      }

      if (req.body.lowStockThreshold !== undefined) {
        updates.lowStockThreshold =
          req.body.lowStockThreshold === ""
            ? 0
            : Number(req.body.lowStockThreshold);
      }

      // Multipart/form-data sends these as strings
      if (req.body.price !== undefined) {
        updates.price = Number(req.body.price);
      }

      if (req.body.cost !== undefined) {
        updates.cost =
          req.body.cost === ""
            ? 0
            : Number(req.body.cost);
      }

      if (req.body.featured !== undefined) {
        updates.featured =
          req.body.featured === "true" ||
          req.body.featured === true;
      }

      if (req.body.tags !== undefined) {
        try {
          updates.tags =
            typeof req.body.tags === "string"
              ? JSON.parse(req.body.tags)
              : req.body.tags;
        } catch {
          return res.status(400).json({
            message: "Invalid tags format.",
          });
        }
      }

      // IMAGE
      if (req.file) {
        const result = await cloudinary.uploader.upload(
          req.file.path,
          {
            folder: "northstar/products",
          }
        );

        updates.imageUrl = result.secure_url;
        updates.imagePublicId = result.public_id;

        // Delete old image from Cloudinary
        if (product.imagePublicId) {
          try {
            await cloudinary.uploader.destroy(
              product.imagePublicId
            );
          } catch (cloudinaryError) {
            console.error(
              "Failed to delete old Cloudinary image:",
              cloudinaryError
            );
          }
        }

        // Remove temporary uploaded file
        await fs.unlink(req.file.path);
      }

      // Nothing changed
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No fields provided for update.",
        });
      }

      const updatedProduct =
        await Product.findByIdAndUpdate(
          id,
          { $set: updates },
          {
            new: true,
            runValidators: true,
          }
        );

      return res.status(200).json({
        message: "Product updated successfully.",
        product: updatedProduct,
      });

    } catch (error) {
      console.error(
        "Update product error:",
        error
      );

      // Cleanup uploaded file if something fails
      if (req.file?.path) {
        try {
          await fs.unlink(req.file.path);
        } catch (cleanupError) {
          console.error(
            "Temporary file cleanup failed:",
            cleanupError
          );
        }
      }

      return res.status(500).json({
        message: "Failed to update product.",
      });
    }
}

export const HandleDeleteProduct = async (req, res) => {
    try {
        const { id } = req.params; 
        if(!id) return res.status(400).json({message: "Product ID is required"});

       
        const product = await Product.findByIdAndDelete(id);
        if(!product) return res.status(404).json({message: "Product not found"});

         // Delete product image from Cloudinary
        if (product.imagePublicId) {
            try {
                await cloudinary.uploader.destroy(product.imagePublicId);
            } catch (cloudinaryError) {
                console.error(
                "Cloudinary image deletion failed:",
                cloudinaryError
                );
                return res.status(500).json({
                message: "Failed to delete product image from Cloudinary"
                });
            }
        }

        return res.status(200).json({
            message: "Product deleted successfully."
        });

    }catch (error) {
        console.error('Delete product error: ', error);
        return res.status(500).json({
            message: "Failed to delete product"
        })
    }

}

export const HandleGetAllProducts = async (req, res) => {
    const AllProducts = await Product.find({status: 'active'}).sort({createdAt: -1});

    if(!AllProducts) return res.status(404).json({message: 'No Products found'});

    return res.status(200).json({
        AllProducts
    });

}

