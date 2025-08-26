import { createRouter, createWebHistory } from "vue-router";
import BankPage from "../views/BankPage.vue";

const router = createRouter({
  history: createWebHistory("/"),
  routes: [
    {
      path: "/",
      name: "BankPageHome",
      component: BankPage,
    },
    {
      path: "/:branchCode/:mainCode",
      name: "BankPage",
      component: BankPage,
      props: true,
    },
  ],
});

export default router;
