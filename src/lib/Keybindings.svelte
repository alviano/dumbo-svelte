<script lang="ts">
    import {keydown} from "./stores";

    function onkeydown(event: KeyboardEvent) {
        // don't interfere with combinations of keys
        if (event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }

        // escape just removes the focus from anything
        if (event.key === "Escape") {
            (document.activeElement as HTMLElement | null)?.blur();
            event.preventDefault();
            return;
        }

        // if something is focused, don't interfere
        if (document.activeElement && document.activeElement.tagName !== "BODY") {
            return;
        }

        const keyboard_event = Object.assign(event, {uKey: event.key.toUpperCase()});
        for (const handler of $keydown) {
            if (handler[1](keyboard_event)) {
                event.preventDefault();
                return;
            }
        }
    }
</script>

<!-- svelte:window removes the listener when the component is destroyed -->
<svelte:window {onkeydown} />
