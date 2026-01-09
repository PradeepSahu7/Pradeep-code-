export const getData = (req, res) => {
  try {
    // Get user ID from headers
    const userId = req.headers["userid"];

    res.status(200).json({
      success: true,
      message: "Request successful",
      data: {
        userId: userId,
        timestamp: new Date().toISOString(),
        info: "This is your data response",
      },
    });
  } catch (error) {
    console.error("Error in getData controller:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};
