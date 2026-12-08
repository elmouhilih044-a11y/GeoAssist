import AppError from "../utils/AppError.js";

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);

    if (error) {
      return next(new AppError(error.message, 400));
    }

    req.body = value;
    next();
  };
};

export default validate;