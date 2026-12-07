import Elysia from 'elysia';

export const scrobble = new Elysia({
	prefix: '/scrobble',
}).post('/', (ctx) => {
	console.log(JSON.stringify(ctx.body));
});
