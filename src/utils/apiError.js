const GENERIC_MESSAGE = 'Something went wrong. Please try again.';

function parseDetailFields(details) {
  if (!Array.isArray(details)) return {};

  return details.reduce((acc, item) => {
    const field = item?.field || item?.path?.[0];
    if (field && !acc[field]) acc[field] = item.message || 'Invalid value.';
    return acc;
  }, {});
}

export function resolveApiError(error, fallbackMessage = GENERIC_MESSAGE) {
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED' || `${error?.message || ''}`.toLowerCase().includes('timeout')) {
      return {
        formMessage: 'The request timed out. Please check your internet connection and try again.',
        fieldErrors: {},
      };
    }

    return {
      formMessage: 'Unable to connect to the server. Please check your internet connection.',
      fieldErrors: {},
    };
  }

  const { status, data } = error.response;
  const serverMessage = data?.message || fallbackMessage;
  const fieldErrors = parseDetailFields(data?.error);

  if (status >= 500) {
    return {
      formMessage: 'Our servers are temporarily unavailable. Please try again in a few minutes.',
      fieldErrors: {},
    };
  }

  if (status === 429) {
    return {
      formMessage: serverMessage || 'Too many requests. Please wait a moment before trying again.',
      fieldErrors: {},
    };
  }

  return { formMessage: serverMessage, fieldErrors };
}
