const ApiError = require('../utils/ApiError');

const validate = (schema, target = 'body') => {
  return (req, res, next) => {
    const data = target === 'body' ? req.body : target === 'query' ? req.query : req.params;
    const { error, value } = schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((d) => d.message);
      return next(new ApiError(400, messages.join('; ')));
    }

    if (target === 'body') req.body = value;
    else if (target === 'query') req.query = value;
    else req.params = value;

    next();
  };
};

module.exports = { validate };
