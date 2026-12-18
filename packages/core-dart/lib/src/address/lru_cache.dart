class LruCache<K, V> {
  LruCache({required this.capacity}) : assert(capacity > 0);

  final int capacity;
  final Map<K, V> _map = <K, V>{};
  final List<K> _order = <K>[];

  bool containsKey(K key) => _map.containsKey(key);

  V? get(K key) {
    if (!_map.containsKey(key)) return null;
    _order.remove(key);
    _order.add(key);
    return _map[key];
  }

  void put(K key, V value) {
    if (_map.containsKey(key)) {
      _order.remove(key);
    } else if (_map.length >= capacity) {
      final oldest = _order.removeAt(0);
      _map.remove(oldest);
    }
    _map[key] = value;
    _order.add(key);
  }
}
