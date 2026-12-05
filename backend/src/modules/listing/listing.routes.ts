import { Router } from "express";
import { uploadListingImages } from "../../middlewares/uploadListingImages";
import {
  authenticate,
  checkAuthorizationForUpdateListing,
} from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";

import {
  listingIdParamSchema,
  createListingSchema,
  updateListingSchema,
  updateListingSchemaStatus,
} from "./listing.schema";
import {
  createListingHandler,
  getMyListingsHandler,
  updateListingHandler,
  deleteListingHandler,
  getListingDetailController,
  getListingsFilterController,
  updateListingStatus,
} from "./listing.controllers";

const router = Router();

/**
 * get all the listings
 */
router.get("/", authenticate, getListingsFilterController);
/**
 * Get single list for the user.
 */

router.get(
  "/:id",
  validate({ params: listingIdParamSchema }),
  getListingDetailController,
);

/**
 * seller crud on listings
 */

router.post(
  "/",
  authenticate,
  uploadListingImages,
  validate({ body: createListingSchema }),
  createListingHandler,
);

router.get("/details/mine", authenticate, getMyListingsHandler);

router.patch(
  "/:id",
  authenticate,
  uploadListingImages,
  validate({ params: listingIdParamSchema, body: updateListingSchema }),
  checkAuthorizationForUpdateListing,
  updateListingHandler,
);

router.delete(
  "/:id",
  authenticate,
  validate({ params: listingIdParamSchema }),
  checkAuthorizationForUpdateListing,
  deleteListingHandler,
);

router.patch(
  "/status/:id",
  authenticate,
  validate(updateListingSchemaStatus),
  checkAuthorizationForUpdateListing,
  updateListingStatus,
);

export default router;
