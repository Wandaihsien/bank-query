<script setup>
import { ref, computed, watch } from "vue";
import bankData from "../assets/bankData.json";
import vSelect from "vue-select";
import "vue-select/dist/vue-select.css";

const bankSelected = computed(() => !!bankName.value);
const branchSelected = computed(() => !!bankBranch.value);

const bankName = ref(null);
const bankBranch = ref(null);

const bankNameOptions = Array.from(
  new Map(
    bankData.map((item) => [
      item.總機構代號,
      `${item.總機構代號} ${item.機構名稱.replace(
        /(銀行|信用合作社|農會|漁會).*$/,
        "$1"
      )}`,
    ])
  )
).map(([code, name]) => ({ label: name, value: code }));

const branchOptions = computed(() => {
  if (!bankName.value) return;
  const code = bankName.value.value;
  return bankData
    .filter(
      (item) =>
        code === item.總機構代號 &&
        /分行|分部|營業部/.test(item.機構名稱) &&
        !/(股份有限公司|有限公司)/.test(item.機構名稱)
    )
    .map((branch) => ({
      label: branch.機構名稱.replace(/^(.*?(銀行|信用合作社|農會|漁會))/, ""),
      value: branch.機構代號,
    }));
});

const selectedBranchInfo = computed(() => {
  if (!bankName.value && !bankBranch.value) return null;
  const code = bankName.value.value;
  return bankData.find(
    (data) =>
      data.總機構代號 === code && data.機構名稱.includes(bankBranch.value.label)
  );
});

const copied = ref(false);
const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(selectedBranchInfo.value.機構代號);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch (err) {
    console.err("複製失敗", err);
  }
};

const copiedUrl = ref(false);
const copyUrl = async () => {
  if (!selectedBranchInfo.value) return;
  const { 總機構代號, 機構代號, 機構名稱 } = selectedBranchInfo.value;
  const url = `http://localhost:5173/${總機構代號}/${機構代號}/${機構名稱}`;
  try {
    await navigator.clipboard.writeText(url);
    copiedUrl.value = true;
    setTimeout(() => (copiedUrl.value = false), 2000);
  } catch (err) {
    console.error("複製網址失敗", err);
  }
};

watch(bankName, () => {
  bankBranch.value = null;
});

watch([bankName, bankBranch], ([bank, branch]) => {
  if (bank && branch) {
    const url = `/${bank.value}/${branch.value}/${selectedBranchInfo.value.機構名稱}`;
    window.history.replaceState(null, "", url);
  } else {
    window.history.replaceState(null, "", "/");
  }
});

const clearSelected = () => {
  bankName.value = "";
  branchName.value = "";
};
</script>

<template>
  <div class="w-full h-screen p-[20px]">
    <h1 class="text-[50px]">台灣銀行代碼查詢</h1>
    <div class="flex gap-2">
      <div>
        <p class="text-[16px]">銀行名稱</p>
        <v-select
          v-model="bankName"
          :options="bankNameOptions"
          placeholder="請輸入關鍵字或銀行代碼"
          class="w-[250px] h-[36px] mt-[5px] text-gray-500"
        />
        <p class="text-[12px] text-gray-500">
          可使用下拉選單或直接輸入關鍵字查詢
        </p>
      </div>
      <div>
        <p class="text-[16px]">分行名稱</p>
        <v-select
          v-model="bankBranch"
          :options="branchOptions"
          placeholder="請選擇分行名稱"
          :disabled="!bankName"
          class="w-[220px] h-[36px] mt-[5px] text-gray-500"
        />
      </div>
    </div>
    <div v-if="bankSelected && branchSelected">
      <div
        v-if="selectedBranchInfo"
        class="w-[1000px] h-[165px] mt-[5px] p-[8px] flex flex-col gap-[3px] border bg-green-100"
      >
        <h2 class="text-[30px]">
          {{
            selectedBranchInfo.機構名稱.replace(
              /(銀行|信用合作社|農會|漁會).*$/,
              "$1"
            )
          }}{{ selectedBranchInfo.總機構代號
          }}{{
            selectedBranchInfo.機構名稱.replace(
              /^(.*?(銀行|信用合作社|農會|漁會))/,
              ""
            )
          }}
        </h2>
        <div class="flex gap-[10px]">
          <p class="text-[20px] font-medium">
            分行代碼 : {{ selectedBranchInfo.機構代號 }}
          </p>
          <button
            @click="copyCode"
            class="w-[72px] h-[28px] border border-black text-white rounded-[5px] text-[14px] cursor-pointer bg-green-500 hover:bg-green-300"
          >
            {{ copied ? "已複製" : "複製代碼" }}
          </button>
        </div>
        <p class="text-[20px] font-medium">
          地址 : {{ selectedBranchInfo.地址 }}
        </p>
        <p class="text-[20px] font-medium">
          電話 : {{ selectedBranchInfo.電話 }}
        </p>
      </div>
      <div class="mt-[10px] flex gap-[5px]">
        <button
          @click="clearSelected"
          class="w-[72px] h-[26px] border rounded-[5px] cursor-pointer text-[14px]"
        >
          重新查詢
        </button>
        <button
          @click="copyUrl"
          class="w-[114px] h-[26px] border border-black text-white rounded-[5px] cursor-pointer text-[14px] bg-blue-500 hover:bg-blue-300"
        >
          {{ copiedUrl ? "已複製" : "複製此頁面連結" }}
        </button>
      </div>
    </div>
  </div>
</template>
