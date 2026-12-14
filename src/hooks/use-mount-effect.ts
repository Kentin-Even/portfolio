// biome-ignore lint/style/noRestrictedImports: seul point d'entrée autorisé vers useEffect.
import { type EffectCallback, useEffect } from "react";

/** Seule porte vers useEffect : synchroniser un système externe au montage, nettoyer au démontage. */
export function useMountEffect(effect: EffectCallback) {
	// biome-ignore lint/correctness/useExhaustiveDependencies: exécuté une seule fois, par contrat.
	useEffect(effect, []);
}
