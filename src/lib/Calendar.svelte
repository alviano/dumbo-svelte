<script lang="ts">
	interface Props {
		/** the calendar id, e.g. `abc@group.calendar.google.com` (an already URL-encoded id also works) */
		src: string;
		/** the time zone used to show the events */
		ctz?: string;
		class?: string;
	}

	let { src, ctz = 'Europe/Rome', class: className = '' }: Props = $props();

	function decode(value: string) {
		try {
			return decodeURIComponent(value);
		} catch {
			return value;
		}
	}

	const url = $derived(
		'https://calendar.google.com/calendar/embed?' +
			new URLSearchParams({
				ctz,
				mode: 'AGENDA',
				showTitle: '0',
				showNav: '0',
				showDate: '0',
				showPrint: '0',
				showTabs: '0',
				showCalendars: '0',
				showTz: '0',
				src: decode(src)
			})
	);
</script>

<iframe class="w-full {className}" title="Calendar" src={url} width="800" height="200"></iframe>
