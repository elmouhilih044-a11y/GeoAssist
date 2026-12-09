import AppError from "../utils/AppError.js"

const validate = (schema, source = "body") => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[source])

        if (error) {
            return next(new AppError(error.message, 400))
        }

        req.validated = value
        next()
    }
}
export default validate;