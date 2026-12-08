export const BATCH_SIZE = 15;

export const PROJECT_ACTIONS = {
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
  SET_SEARCH: 'SET_SEARCH',
  SET_LANGUAGE: 'SET_LANGUAGE',
  SET_SORT: 'SET_SORT',
  LOAD_MORE: 'LOAD_MORE',
  SHOW_LESS: 'SHOW_LESS',
  CLEAR_FILTERS: 'CLEAR_FILTERS',
};

export const initialState = {
  projects: [],
  loading: true,
  error: null, // fatal: nothing to show
  notice: null, // non-fatal: showing cached repos after a failure
  searchQuery: '',
  selectedLanguage: 'all',
  sortBy: 'updated',
  visibleCount: BATCH_SIZE,
};

export function projectReducer(state, action) {
  switch (action.type) {
    case PROJECT_ACTIONS.FETCH_START:
      return { ...state, loading: true, error: null, notice: null };

    case PROJECT_ACTIONS.FETCH_SUCCESS:
      return {
        ...state,
        projects: action.payload.repositories,
        notice: action.payload.notice || null,
        loading: false,
        error: null,
      };

    case PROJECT_ACTIONS.FETCH_ERROR:
      return { ...state, loading: false, error: action.payload };

    case PROJECT_ACTIONS.SET_SEARCH:
      return { ...state, searchQuery: action.payload, visibleCount: BATCH_SIZE };

    case PROJECT_ACTIONS.SET_LANGUAGE:
      return {
        ...state,
        selectedLanguage: action.payload,
        visibleCount: BATCH_SIZE,
      };

    case PROJECT_ACTIONS.SET_SORT:
      return { ...state, sortBy: action.payload, visibleCount: BATCH_SIZE };

    case PROJECT_ACTIONS.CLEAR_FILTERS:
      return {
        ...state,
        searchQuery: '',
        selectedLanguage: 'all',
        sortBy: 'updated',
        visibleCount: BATCH_SIZE,
      };

    case PROJECT_ACTIONS.LOAD_MORE:
      return { ...state, visibleCount: state.visibleCount + BATCH_SIZE };

    case PROJECT_ACTIONS.SHOW_LESS:
      return { ...state, visibleCount: BATCH_SIZE };

    default:
      return state;
  }
}
