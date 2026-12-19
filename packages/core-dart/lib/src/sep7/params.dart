class DepositDestination {
  final String address;
  final String kind;

  const DepositDestination({required this.address, required this.kind});

  factory DepositDestination.fromJson(Map<String, dynamic> json) {
    final address = json['address'];
    final kind = json['kind'];
    if (address is! String) {
      throw const FormatException('DepositDestination.address must be a string');
    }
    if (kind is! String) {
      throw const FormatException('DepositDestination.kind must be a string');
    }
    return DepositDestination(address: address, kind: kind);
  }
}
