<template>
	<v-container fluid>
		<!--		<v-row>-->
		<!--			<v-col cols="3">-->
		<!--				<v-card to="/content/content-hub" color="blue" dark>-->
		<!--					<v-card-title> Content Hub </v-card-title>-->
		<!--				</v-card>-->
		<!--			</v-col>-->
		<!--		</v-row>-->
		<router-view />
	</v-container>
</template>

<script>
export default {
	name: 'ContentView',
};
</script>

<style scoped></style>
