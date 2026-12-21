import 'package:flutter/material.dart';
import 'package:bluewhale_core/bluewhale_core.dart';

void main() {
  runApp(const DepositWalletApp());
}

class DepositWalletApp extends StatelessWidget {
  const DepositWalletApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Stellar Deposit Wallet',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue),
        useMaterial3: true,
      ),
      darkTheme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: Colors.blue,
          brightness: Brightness.dark,
        ),
        useMaterial3: true,
      ),
      themeMode: ThemeMode.system,
      home: const DepositScreen(),
    );
  }
}

/// The two input modes on the deposit screen.
enum _InputMode { manual, uri }

class DepositScreen extends StatefulWidget {
  const DepositScreen({super.key});

  @override
  State<DepositScreen> createState() => _DepositScreenState();
}

class _DepositScreenState extends State<DepositScreen> {
  // Input mode toggle
  _InputMode _inputMode = _InputMode.manual;

  // Manual-mode controllers
  final _addressController = TextEditingController();
  final _memoController = TextEditingController();
  String _selectedMemoType = 'id';

  // URI-mode controller
  final _uriController = TextEditingController();

  // Shared result state
  RoutingResult? _routingResult;
  String? _errorMessage;

  // Extra state from URI mode
  Sep7PayParams? _uriParams;

  @override
  void dispose() {
    _addressController.dispose();
    _memoController.dispose();
    _uriController.dispose();
    super.dispose();
  }

  // ── analysis ─────────────────────────────────────────────────────────────

  void _analyzeManual() {
    setState(() {
      _errorMessage = null;
      _routingResult = null;
      _uriParams = null;

      final address = _addressController.text.trim();
      if (address.isEmpty) {
        _errorMessage = 'Please enter an address';
        return;
      }

      _routingResult = extractRoutingSync(RoutingInput(
        destination: address,
        memoType:
            _memoController.text.isNotEmpty ? _selectedMemoType : 'none',
        memoValue:
            _memoController.text.isNotEmpty ? _memoController.text : null,
      ));
    });
  }

  void _analyzeUri() {
    setState(() {
      _errorMessage = null;
      _routingResult = null;
      _uriParams = null;

      final raw = _uriController.text.trim();
      if (raw.isEmpty) {
        _errorMessage = 'Please paste a web+stellar:pay URI';
        return;
      }

      final uriResult = extractRoutingFromUriString(raw);
      if (!uriResult.isSuccess) {
        _errorMessage =
            '${uriResult.errorCode!.name}: ${uriResult.errorMessage}';
        return;
      }

      _routingResult = uriResult.routing;
      _uriParams = uriResult.params;
    });
  }

  // ── M-address conversion ─────────────────────────────────────────────────

  /// Returns the base G-address from the routing result when an M-address
  /// was used (conflict or not), sourced from [RoutingResult.destinationBaseAccount].
  String? get _muxedBaseG {
    if (_routingResult == null) return null;
    // destinationBaseAccount is set for both pure M-address routing and
    // M-address + memo conflict cases.
    if (!_hasMuxedMemoConflict) return null;
    return _routingResult!.destinationBaseAccount;
  }

  /// True when an M-address + memo conflict warning is present.
  bool get _hasMuxedMemoConflict {
    if (_routingResult == null) return false;
    return _routingResult!.warnings.any(
      (w) =>
          w.code == WarningCode.memoIgnoredForMuxed ||
          w.code == WarningCode.memoPresentWithMuxed,
    );
  }

  void _convertToGAddress() {
    final baseG = _muxedBaseG;
    if (baseG == null) return;
    _addressController.text = baseG;
    _inputMode = _InputMode.manual;
    _analyzeManual();
  }

  // ── build ────────────────────────────────────────────────────────────────

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Stellar Deposit Address'),
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // ── mode selector ──────────────────────────────────────────
              SegmentedButton<_InputMode>(
                segments: const [
                  ButtonSegment(
                    value: _InputMode.manual,
                    label: Text('Manual'),
                    icon: Icon(Icons.edit),
                  ),
                  ButtonSegment(
                    value: _InputMode.uri,
                    label: Text('SEP-0007 URI'),
                    icon: Icon(Icons.link),
                  ),
                ],
                selected: {_inputMode},
                onSelectionChanged: (Set<_InputMode> s) {
                  setState(() {
                    _inputMode = s.first;
                    _errorMessage = null;
                    _routingResult = null;
                    _uriParams = null;
                  });
                },
              ),
              const SizedBox(height: 20),

              if (_inputMode == _InputMode.manual) ...[
                _buildManualInputs(),
              ] else ...[
                _buildUriInput(),
              ],

              const SizedBox(height: 8),

              // ── QR scanner mock ────────────────────────────────────────
              OutlinedButton.icon(
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content:
                          Text('QR scanner integration would go here'),
                    ),
                  );
                },
                icon: const Icon(Icons.qr_code_scanner),
                label: const Text('Scan QR Code'),
              ),
              const SizedBox(height: 24),

              // ── error display ──────────────────────────────────────────
              if (_errorMessage != null)
                _buildErrorBanner(_errorMessage!),

              // ── M-address + memo conflict card ─────────────────────────
              if (_hasMuxedMemoConflict && _muxedBaseG != null)
                _buildConflictCard(_muxedBaseG!),

              // ── routing result ─────────────────────────────────────────
              if (_routingResult != null) ...[
                _buildRoutingResult(_routingResult!),
              ],

              // ── URI params summary ─────────────────────────────────────
              if (_uriParams != null) ...[
                const SizedBox(height: 12),
                _buildUriParamsSummary(_uriParams!),
              ],
            ],
          ),
        ),
      ),
    );
  }

  // ── input sections ───────────────────────────────────────────────────────

  Widget _buildManualInputs() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        TextField(
          key: const Key('addressField'),
          controller: _addressController,
          decoration: const InputDecoration(
            labelText: 'Destination Address',
            hintText: 'G... or M... address',
            border: OutlineInputBorder(),
            prefixIcon: Icon(Icons.account_balance_wallet),
          ),
          onChanged: (_) => _analyzeManual(),
        ),
        const SizedBox(height: 16),

        // Memo type selector — includes hash and return
        Row(
          children: [
            const Text('Memo Type:'),
            const SizedBox(width: 12),
            Expanded(
              child: SegmentedButton<String>(
                segments: const [
                  ButtonSegment(value: 'id', label: Text('ID')),
                  ButtonSegment(value: 'text', label: Text('Text')),
                  ButtonSegment(value: 'hash', label: Text('Hash')),
                  ButtonSegment(value: 'return', label: Text('Return')),
                ],
                selected: {_selectedMemoType},
                onSelectionChanged: (Set<String> selection) {
                  setState(() {
                    _selectedMemoType = selection.first;
                    _analyzeManual();
                  });
                },
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),

        TextField(
          key: const Key('memoField'),
          controller: _memoController,
          decoration: const InputDecoration(
            labelText: 'Memo (optional)',
            hintText: 'Enter routing ID',
            border: OutlineInputBorder(),
            prefixIcon: Icon(Icons.note),
          ),
          onChanged: (_) => _analyzeManual(),
        ),
        const SizedBox(height: 8),
      ],
    );
  }

  Widget _buildUriInput() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        TextField(
          key: const Key('uriField'),
          controller: _uriController,
          decoration: const InputDecoration(
            labelText: 'SEP-0007 URI',
            hintText: 'web+stellar:pay?destination=G...&memo=123&memo_type=MEMO_ID',
            border: OutlineInputBorder(),
            prefixIcon: Icon(Icons.link),
          ),
          maxLines: 3,
          onChanged: (_) => _analyzeUri(),
        ),
        const SizedBox(height: 8),
      ],
    );
  }

  // ── result cards ─────────────────────────────────────────────────────────

  Widget _buildErrorBanner(String message) {
    return Card(
      color: Theme.of(context).colorScheme.errorContainer,
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Row(
          children: [
            Icon(Icons.error,
                color: Theme.of(context).colorScheme.onErrorContainer),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                message,
                style: TextStyle(
                    color: Theme.of(context).colorScheme.onErrorContainer),
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// High-contrast conflict card shown when an M-address is used with a memo.
  Widget _buildConflictCard(String baseG) {
    final cs = Theme.of(context).colorScheme;
    return Card(
      color: cs.errorContainer,
      margin: const EdgeInsets.only(bottom: 12.0),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Icon(Icons.warning_amber_rounded,
                    color: cs.onErrorContainer, size: 24),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'M-address + memo conflict',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: cs.onErrorContainer,
                      fontSize: 15,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              'Memo is ignored when routing via an M-address. '
              'Convert to the base G-address to route with the memo instead.',
              style: TextStyle(color: cs.onErrorContainer),
            ),
            const SizedBox(height: 12),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: cs.onErrorContainer,
                foregroundColor: cs.errorContainer,
              ),
              onPressed: _convertToGAddress,
              icon: const Icon(Icons.swap_horiz),
              label: const Text(
                'Convert to G-address',
                overflow: TextOverflow.ellipsis,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              baseG,
              style: TextStyle(
                fontFamily: 'monospace',
                fontSize: 11,
                color: cs.onErrorContainer.withAlpha(180),
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRoutingResult(RoutingResult result) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Routing Analysis',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const Divider(),
            _buildResultRow('Source', result.source.name),
            if (result.destinationBaseAccount != null)
              _buildResultRow(
                  'Destination', result.destinationBaseAccount!),
            if (result.idString != null)
              _buildResultRow('Routing ID', result.idString!),
            const SizedBox(height: 8),
            if (result.warnings.isNotEmpty) ...[
              const Text(
                'Warnings:',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              ...result.warnings.map(_buildWarningCard),
            ],
            if (result.destinationError != null)
              _buildDestinationErrorCard(result.destinationError!),
          ],
        ),
      ),
    );
  }

  Widget _buildUriParamsSummary(Sep7PayParams params) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'SEP-0007 Parameters',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const Divider(),
            if (params.amount != null)
              _buildResultRow('Amount', params.amount!),
            if (params.assetCode != null)
              _buildResultRow('Asset', params.assetCode!),
            if (params.memo != null)
              _buildResultRow('Memo', params.memo!),
            if (params.memoType != null)
              _buildResultRow('Memo type', params.memoType!),
            if (params.msg != null)
              _buildResultRow('Message', params.msg!),
            if (params.networkPassphrase != null)
              _buildResultRow('Network', params.networkPassphrase!),
          ],
        ),
      ),
    );
  }

  // ── shared helper widgets ─────────────────────────────────────────────────

  Widget _buildResultRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 100,
            child: Text(
              '$label:',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          ),
          Expanded(child: Text(value)),
        ],
      ),
    );
  }

  Widget _buildWarningCard(RoutingWarning warning) {
    final cs = Theme.of(context).colorScheme;

    final Color bg;
    final Color fg;
    final IconData icon;

    switch (warning.severity) {
      case WarningSeverity.error:
        bg = cs.errorContainer;
        fg = cs.onErrorContainer;
        icon = Icons.error;
        break;
      case WarningSeverity.warn:
        bg = cs.tertiaryContainer;
        fg = cs.onTertiaryContainer;
        icon = Icons.warning;
        break;
      default:
        bg = cs.secondaryContainer;
        fg = cs.onSecondaryContainer;
        icon = Icons.info;
    }

    return Card(
      color: bg,
      margin: const EdgeInsets.only(bottom: 8.0),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: fg, size: 20),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    warning.code,
                    style: TextStyle(
                        fontWeight: FontWeight.bold, color: fg),
                  ),
                  Text(warning.message,
                      style: TextStyle(color: fg)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDestinationErrorCard(DestinationError error) {
    final cs = Theme.of(context).colorScheme;
    return Card(
      color: cs.errorContainer,
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Row(
          children: [
            Icon(Icons.error, color: cs.onErrorContainer),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    error.code,
                    style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: cs.onErrorContainer),
                  ),
                  Text(error.message,
                      style: TextStyle(color: cs.onErrorContainer)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
