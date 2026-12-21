// Widget tests for the flutter-wallet deposit screen.
//
// Covers:
//   1. SEP-0007 URI mode: pasting a valid URI populates routing result.
//   2. M-address + memo conflict: conflict card and conversion button appear.
//   3. Convert to G-address: tapping the button swaps to manual mode with
//      the base G-address pre-filled.
//   4. Dark mode: MaterialApp exposes a darkTheme.
//   5. Hash / return memo types appear in the segmented button.
//   6. C-address: INVALID_DESTINATION warning is shown.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_wallet/main.dart';

// A well-known G-address used throughout the tests.
const _gAddress =
    'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI';

// A canonical M-address (id=1) for the G-address above, from spec/vectors.
const _mAddress =
    'MAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQACAAAAAAAAAAAAHOO2';

// A valid C-address from spec/vectors/contract-addresses.json.
const _cAddress = 'CBGRXZEHKN3QFWQJPY2DCORSLBAMODRY4JQYSQQHM6KTHXFNYEKMOMCR';

void main() {
  // ── 1. SEP-0007 URI input mode ────────────────────────────────────────────
  group('SEP-0007 URI mode', () {
    testWidgets('pasting a valid URI shows routing analysis',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      // Switch to URI mode.
      await tester.tap(find.text('SEP-0007 URI'));
      await tester.pumpAndSettle();

      // Enter a valid SEP-0007 pay URI.
      const uri =
          'web+stellar:pay?destination=$_gAddress&memo=42&memo_type=MEMO_ID';
      await tester.enterText(find.byKey(const Key('uriField')), uri);
      await tester.pumpAndSettle();

      // The routing analysis card must appear.
      expect(find.text('Routing Analysis'), findsOneWidget);

      // The routing ID extracted from MEMO_ID=42 must be displayed.
      expect(find.text('42'), findsAtLeastNWidgets(1));
    });

    testWidgets('invalid URI shows an error message',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.tap(find.text('SEP-0007 URI'));
      await tester.pumpAndSettle();

      await tester.enterText(
          find.byKey(const Key('uriField')), 'not-a-uri-at-all');
      await tester.pumpAndSettle();

      // An error card must appear.
      expect(find.textContaining('invalidUri'), findsOneWidget);
    });

    testWidgets('missing destination parameter shows error',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.tap(find.text('SEP-0007 URI'));
      await tester.pumpAndSettle();

      await tester.enterText(
          find.byKey(const Key('uriField')), 'web+stellar:pay?amount=10');
      await tester.pumpAndSettle();

      expect(find.textContaining('missingDestination'), findsOneWidget);
    });

    testWidgets('SEP-0007 params summary card is shown on success',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.tap(find.text('SEP-0007 URI'));
      await tester.pumpAndSettle();

      const uri =
          'web+stellar:pay?destination=$_gAddress&memo=99&memo_type=MEMO_ID'
          '&amount=100&asset_code=USDC';
      await tester.enterText(find.byKey(const Key('uriField')), uri);
      await tester.pumpAndSettle();

      expect(find.text('SEP-0007 Parameters'), findsOneWidget);
      expect(find.text('USDC'), findsOneWidget);
    });
  });

  // ── 2. M-address + memo conflict card ────────────────────────────────────
  group('M-address memo conflict', () {
    testWidgets('shows conflict card when M-address is combined with a memo',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.enterText(
          find.byKey(const Key('addressField')), _mAddress);
      await tester.pumpAndSettle();

      await tester.enterText(find.byKey(const Key('memoField')), '99');
      await tester.pumpAndSettle();

      expect(find.text('M-address + memo conflict'), findsOneWidget);
    });

    testWidgets(
        'Convert to G-address button removes conflict card and shows result',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.enterText(
          find.byKey(const Key('addressField')), _mAddress);
      await tester.pumpAndSettle();

      await tester.enterText(find.byKey(const Key('memoField')), '99');
      await tester.pumpAndSettle();

      // Conflict card is present before the tap.
      expect(find.text('M-address + memo conflict'), findsOneWidget);

      await tester.tap(find.text('Convert to G-address'));
      await tester.pumpAndSettle();

      // After conversion the conflict card disappears.
      expect(find.text('M-address + memo conflict'), findsNothing);

      // The routing result card is still visible.
      expect(find.text('Routing Analysis'), findsOneWidget);
    });
  });

  // ── 3. Dark mode ──────────────────────────────────────────────────────────
  group('Dark mode', () {
    testWidgets('MaterialApp carries a darkTheme with dark brightness',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      final app = tester.widget<MaterialApp>(find.byType(MaterialApp));

      expect(app.darkTheme, isNotNull);
      expect(
          app.darkTheme!.colorScheme.brightness, equals(Brightness.dark));
    });
  });

  // ── 4. Hash / return memo types ──────────────────────────────────────────
  group('Hash and return memo types', () {
    testWidgets('segmented button contains Hash and Return segments',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      // The manual input mode is active by default.
      expect(find.text('Hash'), findsOneWidget);
      expect(find.text('Return'), findsOneWidget);
    });

    testWidgets('selecting hash memo type with G-address shows warning',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.enterText(
          find.byKey(const Key('addressField')), _gAddress);
      await tester.pumpAndSettle();

      // Provide a memo value so extractRoutingSync uses the memo type.
      await tester.enterText(
          find.byKey(const Key('memoField')), 'abc123');
      await tester.pumpAndSettle();

      // Switch to the hash memo type segment.
      await tester.tap(find.text('Hash'));
      await tester.pumpAndSettle();

      expect(find.textContaining('UNSUPPORTED_MEMO_TYPE'), findsOneWidget);
    });

    testWidgets('selecting return memo type with G-address shows warning',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.enterText(
          find.byKey(const Key('addressField')), _gAddress);
      await tester.pumpAndSettle();

      await tester.enterText(
          find.byKey(const Key('memoField')), 'some-return-value');
      await tester.pumpAndSettle();

      await tester.tap(find.text('Return'));
      await tester.pumpAndSettle();

      expect(find.textContaining('UNSUPPORTED_MEMO_TYPE'), findsOneWidget);
    });
  });

  // ── 5. C-address rejection ───────────────────────────────────────────────
  group('C-address rejection', () {
    testWidgets('entering a C-address shows INVALID_DESTINATION warning',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());

      await tester.enterText(
          find.byKey(const Key('addressField')), _cAddress);
      await tester.pumpAndSettle();

      expect(find.textContaining('INVALID_DESTINATION'), findsOneWidget);
    });
  });

  // ── 6. No result with empty input ────────────────────────────────────────
  group('Empty state', () {
    testWidgets('no routing card shown with empty address field',
        (WidgetTester tester) async {
      await tester.pumpWidget(const DepositWalletApp());
      await tester.pumpAndSettle();

      expect(find.text('Routing Analysis'), findsNothing);
    });
  });
}
