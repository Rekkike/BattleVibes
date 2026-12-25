export function replaceScenarioWithDoctrine(currentScenario, doctrine) {
  return doctrine.make();
}

export function exportDoctrineScenario(doctrine, exportGif) {
  return exportGif(doctrine.make());
}
