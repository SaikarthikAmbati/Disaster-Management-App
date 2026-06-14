const express = require("express");
const router = express.Router();

const { sendSMS } =
require("../services/msg91Service");

router.get("/test-msg", async (req, res) => {
  try {
    const result = await sendSMS(
      "+919347741337", // replace with your number
      "Flood alert from DisasterLink"
    );

    res.json({
      success: true,
      result
    });

  } catch (err) {
    console.log(err.response?.data);

    res.status(500).json(
      err.response?.data ||
      err.message
    );
  }
});

module.exports = router;