/// Normalizes SEP-0007 URI scheme and memo type names case-insensitively.
Map<String, String> normalizeSep7Uri(Uri uri) {
  final params = <String, String>{};
  uri.queryParameters.forEach((k, v) {
    params[k.toLowerCase()] = v;
  });
  final memoType = params['memo_type'];
  if (memoType != null) {
    params['memo_type'] = memoType.toLowerCase();
  }
  return params;
}
