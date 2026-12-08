import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { verifyAccessToken } from "../utils/token";
import { ACCESS_TOKEN_COOKIE } from "../config/cookies";
import jwt from "jsonwebtoken";
import { pool } from "../db/pool";

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[ACCESS_TOKEN_COOKIE];

  if (!token) {
    return next(new AppError("Please log in to continue", 401));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(new AppError("Access token expired", 401));
    }
    return next(new AppError("Invalid access token", 401));
  }
}

export const checkAuthorizationForUpdateListing = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const query = `
      SELECT listing_id, status
      FROM listings
      WHERE seller_id = $1 AND listing_id = $2;
    `;

    const { rows, rowCount } = await pool.query(query, [
      req.user?.userId,
      req.params.id,
    ]);

    if (rowCount === 0) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this listing",
      });
    }

    const listing = rows[0];

    if (
      listing.status === "sold" &&
      ["active", "reserved", "archive", "removed"].includes(req.body.status)
    ) {
      return res.status(400).json({
        success: false,
        message: `Couldn't update the status to ${req.body.status} as it is already ${listing.status}.`,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};
