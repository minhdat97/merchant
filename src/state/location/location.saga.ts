import { call, put, takeLatest } from 'redux-saga/effects'

import { LocationApi } from '@/state/location/location.api'
import { locationActions } from '@/state/location/location.slice'
import type { LocationResponse } from '@/state/location/location.types'

const LOCATION_SUCCESS_CODE = 133000

function* getLocationsWorker(action: ReturnType<typeof locationActions.getLocationsRequest>) {
  try {
    const response: LocationResponse = yield call(LocationApi.getLocations, action.payload)

    if (response.code !== LOCATION_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy dữ liệu địa chỉ thất bại')
    }

    yield put(
      locationActions.getLocationsSuccess({
        input: action.payload,
        data: response.data ?? [],
      }),
    )
  } catch (error) {
    yield put(
      locationActions.getLocationsFailure({
        type: action.payload.type,
        error: error instanceof Error ? error.message : 'Lấy dữ liệu địa chỉ thất bại',
      }),
    )
  }
}

export const locationSagaAction = {
  getLocations: (input: Parameters<typeof locationActions.getLocationsRequest>[0]) =>
    locationActions.getLocationsRequest(input),
  clearDistrictWard: () => locationActions.clearDistrictWard(),
  clearWard: () => locationActions.clearWard(),
}

export default function* locationWatcher() {
  yield takeLatest(locationActions.getLocationsRequest.type, getLocationsWorker)
}
