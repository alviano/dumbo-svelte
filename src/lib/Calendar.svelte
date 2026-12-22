<script lang="ts">
	/** `src` is the (URL-encoded) calendar id; `ctz` is the time zone used to show the events */
	let {
		src,
		ctz = 'Europe/Rome',
		class: className = ''
	}: { src: string; ctz?: string; class?: string } = $props();
</script>

<iframe
	class="w-100 {className}"
	title="Calendar"
	src="https://calendar.google.com/calendar/embed?ctz={encodeURIComponent(
		ctz
	)}&mode=AGENDA&showTitle=0&showNav=0&showDate=0&showPrint=0&showTabs=0&showCalendars=0&showTz=0&src={src}"
	width="800"
	height="200"
>
</iframe>
