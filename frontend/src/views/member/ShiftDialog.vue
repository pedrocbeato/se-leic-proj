<template>
  <v-dialog v-model="dialog" persistent width="1300">
    <v-card>
      <v-card-title>
        <span class="headline">
          New Shift
        </span>
      </v-card-title>
      <v-card-text style="min-height: 400px; overflow: visible;">
        <v-form ref="form" lazy-validation>
          <v-row>
            <v-col cols="12" sm="6" md="4">
              <v-text-field
                label="*Location"
                :rules="[
                  (v) => !!v || 'Location name is required',
                  (v) =>
                    isLocationLengthValid(v) ||
                    'Location must be between 20 and 200 characters',
                ]"
                required
                v-model="editShift.location"
                data-cy="locationInput"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6" md="4">
              <v-text-field
                label="*Participants limit"
                :rules="[
                  (v) =>
                    isNumberValid(v) ||
                    'Number of participants is not valid',
                ]"
                required
                v-model="editShift.participantsLimit"
                data-cy="participantsLimitInput"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <VueCtkDateTimePicker
                id="startTimeInput"
                v-model="editShift.startTime"
                format="YYYY-MM-DDTHH:mm:ssZ"
                label="*Start Time"
                :min-date="activity.startingDate"
                :max-date="activity.endingDate"
              ></VueCtkDateTimePicker>
            </v-col>
            <v-col>
              <VueCtkDateTimePicker
                id="endTimeInput"
                v-model="editShift.endTime"
                format="YYYY-MM-DDTHH:mm:ssZ"
                label="*End Time"
                :min-date="activity.startingDate"
                :max-date="activity.endingDate"
              ></VueCtkDateTimePicker>
            </v-col>
          </v-row>
          <v-row v-if="hasShiftDateRangeError">
            <v-col>
              <v-alert
                dense
                outlined
                type="error"
                data-cy="shiftDateRangeError"
              >
                Shift dates must be within activity date range
              </v-alert>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
            color="blue-darken-1"
            variant="text"
            @click="$emit('close-shift-dialog')">
          Close
        </v-btn>
        <v-btn
            :disabled="!canSave"    
            color="blue-darken-1"
            variant="text"
            @click="updateShift"
            data-cy="saveShift"
            >
          Save
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">

import { Vue, Component, Prop, Model } from 'vue-property-decorator';
import Shift from '@/models/shift/Shift';
import VueCtkDateTimePicker from 'vue-ctk-date-time-picker';
import 'vue-ctk-date-time-picker/dist/vue-ctk-date-time-picker.css';
import { ISOtoString } from '@/services/ConvertDateService';
import RemoteServices from '@/services/RemoteServices';
import Activity from '@/models/activity/Activity';


Vue.component('VueCtkDateTimePicker', VueCtkDateTimePicker);
@Component({
  methods: { ISOtoString },
})

export default class ShiftDialog extends Vue {
  @Model('dialog', Boolean) dialog!: boolean;
  @Prop({ type: Shift, required: true }) readonly shift!: Shift;
  @Prop({ type: Activity, required: true }) readonly activity!: Activity;


  editShift: Shift = new Shift();

  async created() {
    this.editShift = new Shift(this.shift);
    this.editShift.activityId = this.activity.id;
  }

  isNumberValid(value: any) {
    if (!/^\d+$/.test(value)) return false;
    const parsedValue = parseInt(value);
    return parsedValue >= 1 && parsedValue <= 5;
  }

  isLocationLengthValid(value: string): boolean {
    if (!value) return false;
    const trimmedValue = value.trim();
    return trimmedValue.length >= 20 && trimmedValue.length <= 200;
  }

  get hasShiftDateRangeError(): boolean {
    if (!this.editShift.startTime || !this.editShift.endTime) {
      return false;
    }

    const activityStart = new Date(this.activity.startingDate).getTime();
    const activityEnd = new Date(this.activity.endingDate).getTime();
    const shiftStart = new Date(this.editShift.startTime).getTime();
    const shiftEnd = new Date(this.editShift.endTime).getTime();

    return (
      Number.isNaN(activityStart) ||
      Number.isNaN(activityEnd) ||
      Number.isNaN(shiftStart) ||
      Number.isNaN(shiftEnd) ||
      shiftStart < activityStart ||
      shiftEnd > activityEnd
    );
  }

  get canSave(): boolean {
    return (
      this.isLocationLengthValid(this.editShift.location) &&
      !!this.editShift.participantsLimit &&
      !!this.editShift.startTime &&
      !!this.editShift.endTime &&
      !this.hasShiftDateRangeError
    );
  }

 
  async updateShift() {
  
     if ((this.$refs.form as Vue & { validate: () => boolean }).validate() ) {
      try {
        if (this.hasShiftDateRangeError) {
          throw new Error('Shift dates must be within activity date range');
        }
        
        if (this.editShift.activityId === null) {
          throw new Error('Activity ID is missing. Cannot update shift.');
        }


        const result = await RemoteServices.createShift(
          this.editShift.activityId, 
          this.editShift
        );
        this.$emit('save-shift', result);
      } catch (error) {
        await this.$store.dispatch('error', error);
      }
    }
  
  }
  
}

</script>

<style scoped lang="scss" >
</style>