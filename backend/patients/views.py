from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import ValidationError
from .models import PatientRecord, UpdateRequest
from .serializers import PatientRecordSerializer, UpdateRequestSerializer

class IsOwnerOrDoctor(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'DOCTOR':
            return True
        return obj.patient == request.user

class PatientRecordList(generics.ListAPIView):
    serializer_class = PatientRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'DOCTOR':
            from django.contrib.auth import get_user_model
            User = get_user_model()
            # Automatically create blank records for any patient who doesn't have one yet
            patients_without_record = User.objects.filter(role='PATIENT', medical_record__isnull=True)
            for p in patients_without_record:
                PatientRecord.objects.create(patient=p)
            return PatientRecord.objects.all()
        return PatientRecord.objects.filter(patient=user)

class PatientRecordDetail(generics.RetrieveUpdateAPIView):
    serializer_class = PatientRecordSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrDoctor]

    def get_object(self):
        if self.request.user.role == 'PATIENT':
            return PatientRecord.objects.get_or_create(patient=self.request.user)[0]
        # For doctors, allow /api/patients/record/<patient_id>/
        patient_id = self.kwargs.get('patient_id')
        if patient_id:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            patient_user = get_object_or_404(User, id=patient_id, role='PATIENT')
            return PatientRecord.objects.get_or_create(patient=patient_user)[0]
        # If no patient_id, return 404
        raise ValidationError({'detail': 'Patient ID required for doctors.'})

class UpdateRequestList(generics.ListCreateAPIView):
    serializer_class = UpdateRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'DOCTOR':
            return UpdateRequest.objects.all()
        return UpdateRequest.objects.filter(patient=user)

    def perform_create(self, serializer):
        serializer.save(patient=self.request.user)

class UpdateRequestDetail(generics.RetrieveUpdateAPIView):
    queryset = UpdateRequest.objects.all()
    serializer_class = UpdateRequestSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrDoctor]

    def update(self, request, *args, **kwargs):
        if request.user.role != 'DOCTOR':
            return Response(
                {'error': 'Only doctors can approve/reject update requests'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().update(request, *args, **kwargs)

class ApproveUpdateRequest(generics.GenericAPIView):
    queryset = UpdateRequest.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrDoctor]

    def post(self, request, pk, *args, **kwargs):
        if request.user.role != 'DOCTOR':
            return Response({'error': 'Only doctors can approve update requests'}, status=status.HTTP_403_FORBIDDEN)
        
        update_request = self.get_object()
        if update_request.status != 'PENDING':
            return Response({'error': 'Request is not pending'}, status=status.HTTP_400_BAD_REQUEST)

        # Apply the update to the patient record
        patient_record = PatientRecord.objects.get(patient=update_request.patient)
        setattr(patient_record, update_request.field_name, update_request.requested_value)
        patient_record.save()

        # Update the request status
        update_request.status = 'APPROVED'
        update_request.save()

        return Response({'status': 'Approved and applied successfully'})

class RejectUpdateRequest(generics.GenericAPIView):
    queryset = UpdateRequest.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrDoctor]

    def post(self, request, pk, *args, **kwargs):
        if request.user.role != 'DOCTOR':
            return Response({'error': 'Only doctors can reject update requests'}, status=status.HTTP_403_FORBIDDEN)
        
        update_request = self.get_object()
        if update_request.status != 'PENDING':
            return Response({'error': 'Request is not pending'}, status=status.HTTP_400_BAD_REQUEST)

        update_request.status = 'REJECTED'
        update_request.save()

        return Response({'status': 'Rejected successfully'})
