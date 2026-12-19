import 'dart:io';

Future<Map<String, dynamic>> runDartAdapter(String vectorPath) async {
  final result = await Process.run('dart', ['run', 'bin/core_dart.dart', 'conformance', vectorPath]);
  return {
    'exitCode': result.exitCode,
    'stdout': result.stdout.toString(),
    'stderr': result.stderr.toString(),
  };
}
