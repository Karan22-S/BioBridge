import Material from "../models/Material.js";

const normalizeMaterialType = (value = "") => {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, " ");
  if (normalized === "cowdung" || normalized === "cow-dung") return "cow dung";
  if (normalized === "cropwaste" || normalized === "crop-waste") return "crop waste";
  return normalized;
};

export const addMaterial = async (req, res) => {
  try {
    const materialPayload = {
      ...req.body,
      type: normalizeMaterialType(req.body.type),
      unit: req.body.unit?.toLowerCase(),
      supplierId: req.user._id,
    };
    const material = await Material.create(materialPayload);
    res.status(201).json(material);
  } catch (error) {
    res.status(400).json({ message: "Could not add material", error: error.message });
  }
};

export const listMaterials = async (req, res) => {
  try {
    const { pincode, type, minPrice, maxPrice, search, sortBy = "latest" } = req.query;
    const query = { isAvailable: true };
    if (pincode) query.pincode = pincode;
    if (type) query.type = normalizeMaterialType(type);
    if (search) query.location = { $regex: search, $options: "i" };
    if (minPrice || maxPrice) query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);

    const sortMap = {
      latest: { createdAt: -1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
    };
    const materials = await Material.find(query)
      .populate("supplierId", "name location contact isVerified")
      .sort(sortMap[sortBy] || sortMap.latest);

    const prices = materials.map((item) => item.price);
    res.json({
      items: materials,
      comparison: {
        minPrice: prices.length ? Math.min(...prices) : 0,
        maxPrice: prices.length ? Math.max(...prices) : 0,
        averagePrice: prices.length
          ? Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length)
          : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch materials", error: error.message });
  }
};

export const getDemandSupplyMatch = async (req, res) => {
  try {
    const { pincode, maxPrice } = req.query;
    const query = { isAvailable: true };
    if (pincode) query.pincode = pincode;
    if (maxPrice) query.price = { $lte: Number(maxPrice) };

    const items = await Material.find(query)
      .populate("supplierId", "name location isVerified")
      .sort({ price: 1 })
      .limit(10);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch matching materials", error: error.message });
  }
};
