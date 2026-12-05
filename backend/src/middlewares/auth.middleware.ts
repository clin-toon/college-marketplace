import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { verifyAccessToken } from "../utils/token";
import { ACCESS_TOKEN_COOKIE } from "../config/cookies";
import jwt from "jsonwebtoken";
import { pool } from "../db/pool";
import { success } from "zod";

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
  const getListingsIdOfLoggedInUser = `select l.listing_id from 
  users u join listings l on u.user_id = l.seller_id
  where u.user_id = $1;
  `;

  const listOfIds = await pool.query(getListingsIdOfLoggedInUser, [
    req.user?.userId,
  ]);

  if (listOfIds.rowCount === 0) {
    return res.status(404).json({
      success: "false",
      message: "Unable to find the list id ",
    });
  }
  let matchFound = false;

  // checking whether the current logged in user
  listOfIds.rows.forEach((item) => {
    if (item.listing_id == req.params.id) {
      matchFound = true;
    }
  });
  if (!matchFound)
    return res.status(403).json({
      success: false,
      message: "You are not authorized to update this listing",
    });
  next();
};
