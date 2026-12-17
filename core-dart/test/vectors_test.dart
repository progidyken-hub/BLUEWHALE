import 'dart:convert';
import 'dart:io';

import 'package:test/test.dart';

import 'package:stellar_address_kit/stellar_address_kit.dart';

void main() {
  final vectorsDir = Directory('spec/vectors');

  group('non-destination SEP-0023 StrKey vectors', () {
    final file = File('${vectorsDir.path}/non-destination-strkeys.json');

    test('vector file exists and is valid JSON', () {
      expect(file.existsSync(), isTrue,
          reason: 'spec/vectors/non-destination-strkeys.json must exist');
      final decoded = jsonDecode(file.readAsStringSync());
      expect(decoded, isA<Map<String, dynamic>>());
    });

    final vectors = file.existsSync()
        ? (jsonDecode(file.readAsStringSync()) as Map<String, dynamic>)['vectors']
            as List<dynamic>
        : <dynamic>[];

    test('covers all five non-destination prefixes', () {
      final prefixes = vectors
          .map((v) => (v as Map<String, dynamic>)['prefix'] as String)
          .toSet();
      expect(prefixes, containsAll(<String>['S', 'T', 'X', 'P', 'L']));
    });

    for (final raw in vectors) {
      final vector = raw as Map<String, dynamic>;
      final prefix = vector['prefix'] as String;
      final strKey = vector['strKey'] as String;
      final mustNotReflect = vector['mustNotReflectInput'] == true;

      test('$prefix prefix is rejected with UNKNOWN_PREFIX', () {
        expect(
          () => decodeStrKey(strKey),
          throwsA(isA<StellarAddressException>().having(
            (e) => e.code,
            'code',
            'UNKNOWN_PREFIX',
          )),
        );
      });

      test('$prefix prefix fails extractRouting', () {
        expect(
          () => extractRouting(strKey),
          throwsA(isA<StellarAddressException>()),
        );
      });

      if (mustNotReflect) {
        test('$prefix secret seed is never reflected in error messages', () {
          try {
            decodeStrKey(strKey);
            fail('expected decodeStrKey to throw');
          } on StellarAddressException catch (e) {
            expect(e.toString(), isNot(contains(strKey)));
            expect(e.message, isNot(contains(strKey)));
          }

          try {
            extractRouting(strKey);
            fail('expected extractRouting to throw');
          } on StellarAddressException catch (e) {
            expect(e.toString(), isNot(contains(strKey)));
            expect(e.message, isNot(contains(strKey)));
          }
        });
      }
    }
  });
}
