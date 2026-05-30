/**
 * =========================================
 * RESPONSE UTILS
 * =========================================
 * Standardized API response helper.
 *
 * Tujuan:
 * - konsisten
 * - clean controller
 * - mudah maintenance
 * =========================================
 */

class Response {
  /**
   * =========================================
   * SUCCESS RESPONSE
   * =========================================
   */
  success(
    res,
    data = {},
    message = 'Success',
    statusCode = 200
  ) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  /**
   * =========================================
   * ERROR RESPONSE
   * =========================================
   */
  error(
    res,
    message = 'Internal server error',
    statusCode = 500,
    errors = null
  ) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
  }

  /**
   * =========================================
   * VALIDATION ERROR
   * =========================================
   */
  validation(
    res,
    errors = null,
    message = 'Validation error'
  ) {
    return res.status(422).json({
      success: false,
      message,
      errors,
    });
  }

  /**
   * =========================================
   * NOT FOUND
   * =========================================
   */
  notFound(
    res,
    message = 'Resource not found'
  ) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  /**
   * =========================================
   * UNAUTHORIZED
   * =========================================
   */
  unauthorized(
    res,
    message = 'Unauthorized'
  ) {
    return res.status(401).json({
      success: false,
      message,
    });
  }
}

export default new Response();