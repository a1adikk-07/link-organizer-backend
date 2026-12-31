import Joi from "joi";

export const createLinkCardsSchema = Joi.object({
  // Обязательные поля
  title: Joi.string().trim().required(),

  firstLinkName: Joi.string().trim().required(),
  firstLink: Joi.string().trim().required(),

  // Необязательные поля
  secondLinkName: Joi.string().allow("").optional(),
  secondLink: Joi.string().allow("").optional(),

  thirdLinkName: Joi.string().allow("").optional(),
  thirdLink: Joi.string().allow("").optional(),

  fourthLinkName: Joi.string().allow("").optional(),
  fourthLink: Joi.string().allow("").optional(),

  favorite: Joi.boolean().optional(),
});

export const updateLinkCardsSchema = Joi.object({
  title: Joi.string().trim(),

  firstLinkName: Joi.string().trim(),
  firstLink: Joi.string().trim(),

  secondLinkName: Joi.string().allow(""),
  secondLink: Joi.string().allow(""),

  thirdLinkName: Joi.string().allow(""),
  thirdLink: Joi.string().allow(""),

  fourthLinkName: Joi.string().allow(""),
  fourthLink: Joi.string().allow(""),

  favorite: Joi.boolean(),
});