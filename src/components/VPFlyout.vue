<script lang="ts" setup generic="T extends TritoTheme.NavItem">
import VPMenu from './VPMenu.vue';
import { IconChevronDown } from '@tabler/icons-vue';
import { onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue';
import type { TritoTheme } from '@/shared';

defineProps<{
	icon?: string;
	button?: string;
	label?: string;
	items?: Array<T>;
	noChevron?: boolean;
}>();

const open = ref(false);
const menuStyle = ref({ left: '', top: '' });
const flyout = useTemplateRef('flyout');
const buttonRef = useTemplateRef('buttonRef');
const handleClickOutside = (e: PointerEvent) => {
	if (open.value && !flyout.value?.contains(e.target as Node)) open.value = false;
};

onMounted(() => {
	window.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
	window.removeEventListener('click', handleClickOutside);
});

watch(open, (value) => {
	if (!buttonRef.value || !value) return;
	const { bottom, left, width } = buttonRef.value.getBoundingClientRect();
	menuStyle.value = { left: `${left + width / 2}px`, top: `${bottom + 10}px` };
});
</script>

<template>
	<div class="VPFlyout flex-center" ref="flyout">
		<button
			type="button"
			aria-haspopup="true"
			:aria-expanded="open"
			:aria-label="label"
			@click="open = !open"
			@mouseenter="open = true"
			ref="buttonRef"
		>
			<span v-if="button || icon || $slots.icon" class="text flex-center">
				<slot name="icon" />
				<span v-if="icon" :class="[icon, 'option-icon']" />
				<span v-if="button" v-html="button" />
				<IconChevronDown v-if="!noChevron" class="text-icon" />
			</span>

			<span v-else class="vpi-ellipsis icon" />
		</button>

		<!-- VitePress SSG materializes only body-targeted teleports into the HTML, any other selector breaks hydration -->
		<Teleport to="body">
			<Transition name="fadeDown">
				<div class="menu" v-if="open" @mouseleave="open = false" :style="menuStyle">
					<VPMenu :items>
						<slot />
					</VPMenu>
				</div>
			</Transition>
		</Teleport>
	</div>
</template>

<style lang="scss" scoped>
.VPFlyout {
	position: relative;
}

.text {
	font-size: 16px;
	font-weight: 500;
}

.option-icon {
	margin-right: 0px;
	font-size: 16px;
}

.text-icon {
	margin-left: 4px;
	width: 14px;
	height: 14px;
}

.icon {
	font-size: 20px;
}

.menu {
	display: flex;
	justify-content: center;
	position: fixed;
	width: 0;
	overflow: visible;
	z-index: var(--vp-z-index-nav);
}
</style>
