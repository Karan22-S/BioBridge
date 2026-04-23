import Product from "../models/Product.js";
import Review from "../models/Review.js";

export const addProduct = async (req, res) => {
  try {
    const productPayload = {
      ...req.body,
      type: "biogas",
      deliveryType: "cylinder",
      plantId: req.user._id,
    };
    const product = await Product.create(productPayload);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: "Could not add product", error: error.message });
  }
};

export const listProducts = async (req, res) => {
  try {
    const { pincode, type, minPrice, maxPrice, search, sortBy = "latest" } = req.query;
    const query = { isAvailable: true };
    if (pincode) query.pincode = pincode;
    if (type) query.type = type;
    if (search) query.location = { $regex: search, $options: "i" };
    if (minPrice || maxPrice) query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);

    const sortMap = {
      latest: { createdAt: -1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
      ratingHigh: { rating: -1 },
    };

    const products = await Product.find(query)
      .populate("plantId", "name location contact")
      .sort(sortMap[sortBy] || sortMap.latest);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch products", error: error.message });
  }
};

export const addReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    await Review.create({ productId, reviewerId: req.user._id, rating, comment });

    const reviews = await Review.find({ productId });
    const average = reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;
    await Product.findByIdAndUpdate(productId, { rating: average, totalReviews: reviews.length });

    res.status(201).json({ message: "Review added" });
  } catch (error) {
    res.status(500).json({ message: "Could not add review", error: error.message });
  }
};
