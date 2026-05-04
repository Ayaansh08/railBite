const { validatePnrFormat } = require("../utils/validation");
const { createError } = require("../utils/errorFactory");

/**
 * Mock journey data keyed loosely by last digit of PNR
 * so different PNRs return slightly different routes — useful for demos.
 */
const MOCK_TRAINS = [
  {
    trainNumber: "12009",
    trainName: "Shatabdi Express",
    from: { code: "NDLS", name: "New Delhi" },
    to: { code: "LKO", name: "Lucknow" },
    departure: "2026-04-29T10:00:00",
    arrival: "2026-04-29T16:30:00",
    journeyStations: [
      { code: "NDLS", name: "New Delhi",   stopType: "starting",    arrivalTime: null,           departureTime: "10:00" },
      { code: "KURJ", name: "Kurukshetra", stopType: "halting",     arrivalTime: "11:45",        departureTime: "11:47" },
      { code: "AGC",  name: "Agra Cantt",  stopType: "halting",     arrivalTime: "13:20",        departureTime: "13:22" },
      { code: "LKO",  name: "Lucknow",     stopType: "destination", arrivalTime: "16:30",        departureTime: null    },
    ],
  },
  {
    trainNumber: "12301",
    trainName: "Rajdhani Express",
    from: { code: "NDLS", name: "New Delhi" },
    to: { code: "HWH", name: "Howrah" },
    departure: "2026-04-29T16:55:00",
    arrival: "2026-04-30T09:55:00",
    journeyStations: [
      { code: "NDLS", name: "New Delhi",  stopType: "starting",    arrivalTime: null,    departureTime: "16:55" },
      { code: "GAYA", name: "Gaya Jn",    stopType: "halting",     arrivalTime: "00:52", departureTime: "00:54" },
      { code: "DHN",  name: "Dhanbad Jn", stopType: "halting",     arrivalTime: "04:30", departureTime: "04:32" },
      { code: "HWH",  name: "Howrah",     stopType: "destination", arrivalTime: "09:55", departureTime: null    },
    ],
  },
];

/**
 * Build a mock PNR response.
 * Rotates through MOCK_TRAINS based on the last digit of the PNR.
 * @param {string} pnr
 * @returns {object}
 */
const buildMockJourney = (pnr) => {
  const index = parseInt(pnr.slice(-1), 10) % MOCK_TRAINS.length;
  const train = MOCK_TRAINS[index];
  return {
    pnr,
    ...train,
    passengerCount: 1,
    bookingClass: "CC",
    bookingStatus: "CNF",
  };
};

/**
 * POST /api/v1/pnr/validate
 * Validates the PNR format and returns mock journey data.
 */
exports.validatePnr = async (req, res, next) => {
  try {
    const { pnr } = req.body;

    if (!pnr) {
      return next(createError(400, "PNR is required."));
    }

    const trimmedPnr = String(pnr).trim();

    if (!validatePnrFormat(trimmedPnr)) {
      return next(createError(400, "Invalid PNR format. Must be exactly 10 digits."));
    }

    const journey = buildMockJourney(trimmedPnr);

    return res.status(200).json({
      success: true,
      message: "PNR validated successfully.",
      data: journey,
    });
  } catch (err) {
    next(err);
  }
};