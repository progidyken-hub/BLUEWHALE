import 'dart:io';

Future<Map<String, dynamic>> runGoAdapter(String vectorPath) async {
  final result = await Process.run('go', ['run', './scripts/conformance/go_runner.go', vectorPath]);
  return {
    'exitCode': result.exitCode,
    'stdout': result.stdout.toString(),
    'stderr': result.stderr.toString(),
  };
}
