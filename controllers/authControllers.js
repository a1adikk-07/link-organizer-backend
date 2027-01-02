import bcrypt from "bcrypt";
import crypto from "crypto";

import jwt from "jsonwebtoken";

import { verifyGoogleToken } from "../services/googleAuthService.js";

import * as authServices from "../services/authServices.js";

import ctrlWrapper from "../decorators/ctrlWrapper.js";

import HttpError from "../helpers/HttpError.js";
import { token } from "morgan";

const { JWT_SECRET } = process.env;

const signup = async (req, res) => {
  const { email, password } = req.body;
  const user = await authServices.findUser({ email });

  if (user) {
    throw HttpError(409, "Email already in use");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const newUser = await authServices.signup({
    ...req.body,
    password: hashPassword,
  });

  const { _id: id } = newUser;
  
  const token = jwt.sign({id}, JWT_SECRET, { expiresIn: "12h" });
  await authServices.updateUser({ _id: id }, { token });

  res.status(201).json({
    user: {
      username: newUser.username,
      email: newUser.email,
    },
    token
  });
};

const singin = async (req, res) => {
  const { email, password } = req.body;
  const user = await authServices.findUser({ email });

  if (!user) {
    throw HttpError(401, "Email or password invalid");
  }

  const passwordCompare = await bcrypt.compare(password, user.password);

  if (!passwordCompare) {
    throw HttpError(401, "Password invalid");
  }

  const { _id: id, username } = user;

  const payload = {
    id,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });

  await authServices.updateUser({ _id: id }, { token });

  res.json({
    token,
    user: {username, email}
  });
};

const googleAuth = async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    throw HttpError(400, "Google credential is required");
  }

  let googleUser;

  try {
    googleUser = await verifyGoogleToken(credential);
  } catch (error) {
    throw HttpError(401, "Google authentication failed");
  }

  let user = await authServices.findUser({
    email: googleUser.email,
  });

  if (!user) {
    // Генерируем случайный пароль, чтобы сохранить
    // совместимость с текущей схемой User.
    const randomPassword = crypto.randomBytes(32).toString("hex");
    const hashPassword = await bcrypt.hash(randomPassword, 10);

    user = await authServices.signup({
      username: googleUser.username,
      email: googleUser.email,
      password: hashPassword,
    });
  }

  const { _id: id, username, email } = user;

  const token = jwt.sign(
    { id },
    JWT_SECRET,
    { expiresIn: "12h" }
  );

  await authServices.updateUser(
    { _id: id },
    { token }
  );

  res.json({
    token,
    user: {
      username,
      email,
    },
  });
};

const getCurrent = async (req, res) => {
  const { username, email } = req.user;

  res.json({
    user: {
      username,
      email,
    }
  });
};

const signout = async (req, res) => {
  const { _id } = req.user;

  await authServices.updateUser({ _id }, { token: '' });

  res.json({
    message: "Signout success"
  })

  
};


export default {
  signup: ctrlWrapper(signup),
  singin: ctrlWrapper(singin),
  googleAuth: ctrlWrapper(googleAuth),
  getCurrent: ctrlWrapper(getCurrent),
  signout: ctrlWrapper(signout),
};
