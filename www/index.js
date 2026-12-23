export default {
  fetch(request) {
    const { pathname, search } = new URL(request.url);
    return Response.redirect(`https://antctl.com${pathname}${search}`, 301);
  },
};
